import type { Envelope, PlayingAudio } from "../../audio/types";
import { ConfettiEffect } from "../../effects/ConfettiEffect";
import { ExplodingTextEffect } from "../../effects/ExplodingTextEffect";
import type { Effect } from "../../effects/Effect";
import { midiNoteName, renderKeyboard } from "../../keyboard";
import { setGuessFeedback } from "../guessFeedback";
import {
  HIGHEST_GAME_OCTAVE,
  LOWEST_GAME_OCTAVE,
  midiOctave,
  octaveFirstMidi,
  octavePitchMidi,
} from "../octaveRange";
import type { GuessOctaveView } from "./guessOctaveView";
import { DefaultHints, type Hints } from "../hints";
import { EndGameView } from "../endGameView";
import {
  OctaveGameStats,
  type GameStats,
  type RoundStats,
} from "../gameStats";
import { localize } from "../../localization";

const TARGET_DURATION_SECONDS: number = 1.2;
const PITCH_CLASS_COUNT: number = 12;
const GAME_ENVELOPE: Envelope = {
  attack: 0.005,
  decay: 0,
  sustain: 1,
  release: 0.05,
};

interface OctaveGuess {
  readonly octave: number;
  readonly playedNote: number;
  readonly pressedNote: number;
  readonly isCorrect: boolean;
}

/**
 * Runs the guess-octave game: identify the octave of a played note by
 * clicking any key of that octave on the musical keyboard.
 */
export class GuessOctaveController {
  private readonly view: GuessOctaveView;
  private readonly playNote: (midiNote: number, envelope: Envelope) => PlayingAudio;
  private readonly hints: Hints;
  private readonly stats: GameStats;
  private readonly winEffects: readonly Effect[] = [
    new ConfettiEffect(),
    new ExplodingTextEffect(),
  ];
  private targetNote: number = 0;
  private targetPitchClass: number = 0;
  private targetOctave: number = 4;
  private guesses: OctaveGuess[] = [];
  private gameActive: boolean = false;
  private roundOver: boolean = false;
  private guessesAllowed: number = 3;
  private roundsAllowed: number = 10;
  private roundNumber: number = 0;
  private endGameView: EndGameView | undefined;
  private playbackToken: number = 0;
  private playbackTimeout: number | undefined;
  private playbackVoice: PlayingAudio | undefined;
  private readonly removedHintOctaves: Set<number> = new Set<number>();
  private readonly unselectedSettingOctaves: Set<number> = new Set<number>();

  /**
   * Creates the guess-octave controller and wires its game controls.
   * @param view The guess-octave view that owns settings and game controls.
   * @param playNote Starts an audio voice for a MIDI note and envelope.
   */
  constructor(
    view: GuessOctaveView,
    playNote: (midiNote: number, envelope: Envelope) => PlayingAudio,
    hintsImplementation?: Hints,
    statsImplementation?: GameStats,
  ) {
    this.view = view;
    this.playNote = playNote;
    this.hints = hintsImplementation ?? new DefaultHints(
      { hintsAllowed: 3, hintsUsed: 0 },
      () => this.updateHintsOutput(),
    );
    this.stats = statsImplementation ?? new OctaveGameStats();

    this.view.form.addEventListener("submit", (event: SubmitEvent): void => {
      event.preventDefault();
      this.startGame();
    });
    this.view.startNewGameButton.addEventListener("click", (): void => {
      this.resetGame();
    });
    this.view.replayButton.addEventListener("click", (): void => this.playTarget());
    this.view.hintButton.addEventListener("click", (): void => this.useHint());
    this.view.nextRoundButton.addEventListener("click", (): void => {
      if (this.roundNumber >= this.roundsAllowed) {
        this.endGame();
      } else {
        this.startRound();
      }
    });
    this.renderGameKeyboard([4, 5]);
    this.setKeyboardDisabled(true);
  }

  /**
   * Clears every guess-octave state and restores the settings view.
   */
  resetGame(): void {
    this.gameActive = false;
    this.endGameView?.element.remove();
    this.endGameView = undefined;
    this.view.settingsPanel.hidden = false;
    this.view.gamePanel.hidden = true;
    this.stopPlayback();
    this.targetNote = 0;
    this.targetPitchClass = 0;
    this.targetOctave = 4;
    this.guesses = [];
    this.roundOver = false;
    this.removedHintOctaves.clear();
    this.guessesAllowed = this.view.guessLimitInput.valueAsNumber || 3;
    this.hints.reset(this.view.hintLimitInput.valueAsNumber || 0);
    this.view.gamePanel.hidden = true;
    this.view.form.hidden = false;
    this.view.startNewGameButton.hidden = true;
    this.view.settingsStatus.textContent = "";
    this.view.statsOutput.textContent = "";
    this.view.statsOutput.hidden = true;
    this.roundNumber = 0;
    this.view.roundOutput.textContent = "Round: 0 / 0";
    this.view.scoreOutput.textContent = "Score: 0";
    this.stats.reset();
    this.view.hintLimitInput.setCustomValidity("");
    this.view.guessLimitInput.setCustomValidity("");
    this.view.roundLimitInput.setCustomValidity("");
    this.view.replayButton.hidden = false;
    this.view.replayButton.disabled = true;
    this.view.hintButton.disabled = true;
    this.view.nextRoundButton.hidden = true;
    this.view.nextRoundButton.textContent = localize("Next round");
    this.view.status.textContent = "";
    this.view.details.replaceChildren();
    this.view.guessList.replaceChildren();
    this.restoreHintKeys();
    this.applyUnselectedSettingOctaves();
    this.setKeyboardDisabled(true);
    this.updateAttemptsOutput();
    this.hints.updateView();
  }

  /**
   * Validates settings, then starts the first round of the game.
   */
  private startGame(): void {
    const octaves: number[] = this.view.octaveFieldset.selectedOctaves();
    if (octaves.length === 0) {
      this.view.settingsStatus.textContent = localize("Select at least one octave.");
      return;
    }
    this.view.settingsStatus.textContent = "";

    const hintsAllowed: number = this.view.hintLimitInput.valueAsNumber;
    if (!Number.isInteger(hintsAllowed) || hintsAllowed < 0 || hintsAllowed > 10) {
      this.view.hintLimitInput.setCustomValidity(
        localize("Enter a whole number from 0 to 10."),
      );
      this.view.hintLimitInput.reportValidity();
      return;
    }
    this.view.hintLimitInput.setCustomValidity("");

    const guessesAllowed: number = this.view.guessLimitInput.valueAsNumber;
    if (!Number.isInteger(guessesAllowed) || guessesAllowed < 1 || guessesAllowed > 10) {
      this.view.guessLimitInput.setCustomValidity(
        localize("Enter a whole number from 1 to 10."),
      );
      this.view.guessLimitInput.reportValidity();
      return;
    }
    this.view.guessLimitInput.setCustomValidity("");
    const roundsAllowed: number = this.view.roundLimitInput.valueAsNumber;
    if (!Number.isInteger(roundsAllowed) || roundsAllowed < 1 || roundsAllowed > 50) {
      this.view.roundLimitInput.setCustomValidity(
        localize("Enter a whole number from 1 to 50."),
      );
      this.view.roundLimitInput.reportValidity();
      return;
    }
    this.view.roundLimitInput.setCustomValidity("");

    this.hints.reset(hintsAllowed);
    this.stats.reset();
    this.view.statsOutput.textContent = "";
    this.view.statsOutput.hidden = true;
    this.view.settingsStatus.textContent = "";
    this.guessesAllowed = guessesAllowed;
    this.roundsAllowed = roundsAllowed;
    this.roundNumber = 0;
    this.gameActive = true;
    this.view.form.hidden = true;
    this.view.startNewGameButton.hidden = false;
    this.view.gamePanel.hidden = false;
    this.view.hintButton.disabled = false;
    this.updateAttemptsOutput();
    this.hints.updateView();
    this.startRound();
  }

  /**
   * Starts one round: picks a note, renders the octave keyboard, and plays it.
   */
  private startRound(): void {
    if (!this.gameActive) {
      return;
    }
    if (this.roundNumber >= this.roundsAllowed) {
      return;
    }
    this.roundNumber += 1;
    this.view.roundOutput.textContent =
      `Round: ${this.roundNumber} / ${this.roundsAllowed}`;
    this.view.scoreOutput.textContent = `Score: ${this.stats.summary().points}`;
    this.view.statsOutput.hidden = true;
    this.stopPlayback();
    const octaves: number[] = this.view.octaveFieldset.selectedOctaves();
    if (octaves.length === 0) {
      this.gameActive = false;
      return;
    }
    const lowest: number = Math.min(...octaves);
    const highest: number = Math.max(...octaves);
    const chosenOctave: number | undefined =
      octaves[Math.floor(Math.random() * octaves.length)];
    if (chosenOctave === undefined) {
      this.gameActive = false;
      return;
    }
    this.targetOctave = chosenOctave;
    this.targetPitchClass = Math.floor(Math.random() * PITCH_CLASS_COUNT);
    this.targetNote = octavePitchMidi(this.targetOctave, this.targetPitchClass);
    this.guesses = [];
    this.roundOver = false;
    this.removedHintOctaves.clear();
    this.view.status.textContent = "";
    this.view.details.replaceChildren();
    this.view.guessList.replaceChildren();
    this.view.replayButton.disabled = false;
    this.view.replayButton.hidden = false;
    this.view.nextRoundButton.hidden = true;
    this.view.nextRoundButton.textContent = localize("Next round");
    this.view.hintButton.disabled = false;
    this.renderGameKeyboard(octaves, lowest, highest);
    this.setKeyboardDisabled(false);
    this.applyUnselectedSettingOctaves(octaves);
    this.updateAttemptsOutput();
    this.hints.updateView();
    this.playTarget();
  }

  /**
   * Renders the musical keyboard spanning the selected octaves.
   * @param octaves The selected octaves (used for the fallback range).
   * @param lowest The lowest selected octave to render from.
   * @param highest The highest selected octave to render to.
   */
  private renderGameKeyboard(
    octaves: readonly number[],
    lowest: number = Math.min(...octaves),
    highest: number = Math.max(...octaves),
  ): void {
    const firstMidiNote: number = octaveFirstMidi(lowest);
    const keyCount: number = (highest - lowest + 1) * PITCH_CLASS_COUNT + 1;
    renderKeyboard(
      this.view.keyboardContainer,
      keyCount,
      {
        onPress: (midiNote: number): void => this.pressGuessKey(midiNote),
        onRelease: (): void => {},
        onHover: (): void => {},
        onLeave: (): void => {},
      },
      firstMidiNote,
    );
  }

  private playTarget(): void {
    if (this.targetNote === 0) {
      return;
    }
    this.stopPlayback();
    this.view.status.textContent = "Listen to the note…";
    let voice: PlayingAudio;
    try {
      voice = this.playNote(this.targetNote, GAME_ENVELOPE);
    } catch (error: unknown) {
      this.showPlaybackError(error);
      return;
    }
    const token: number = this.playbackToken;
    this.playbackVoice = voice;
    void voice.ready
      .then((): void => {
        if (token !== this.playbackToken || this.playbackVoice !== voice) {
          return;
        }
        this.playbackTimeout = window.setTimeout((): void => {
          if (token !== this.playbackToken) {
            return;
          }
          voice.release();
          this.playbackVoice = undefined;
          this.view.status.textContent =
            "Your turn. Click a key of the octave you hear.";
        }, TARGET_DURATION_SECONDS * 1000);
      })
      .catch((error: unknown): void => {
        if (token === this.playbackToken) {
          this.stopPlayback();
          this.showPlaybackError(error);
        }
      });
  }

  /**
   * Handles a keyboard press: plays the heard pitch in the clicked octave
   * and evaluates the octave guess.
   * @param pressedNote The MIDI note of the pressed keyboard key.
   */
  private pressGuessKey(pressedNote: number): void {
    if (!this.gameActive || this.roundOver) {
      return;
    }
    this.stopPlayback();
    const guessedOctave: number = midiOctave(pressedNote);
    const playedNote: number = octavePitchMidi(
      guessedOctave,
      this.targetPitchClass,
    );
    const isCorrect: boolean = guessedOctave === this.targetOctave;
    this.markGuessedKey(pressedNote, isCorrect);
    try {
      const voice: PlayingAudio = this.playNote(playedNote, GAME_ENVELOPE);
      void voice.ready.catch((error: unknown): void => this.showPlaybackError(error));
      window.setTimeout((): void => voice.release(), TARGET_DURATION_SECONDS * 1000);
    } catch (error: unknown) {
      this.showPlaybackError(error);
      return;
    }
    this.guesses.push({
      octave: guessedOctave,
      playedNote,
      pressedNote,
      isCorrect,
    });
    this.renderGuesses();
    this.updateAttemptsOutput();
    if (isCorrect) {
      this.finishRound(true);
    } else if (this.guesses.length >= this.guessesAllowed) {
      this.finishRound(false);
    } else {
      const remaining: number = this.guessesAllowed - this.guesses.length;
      const guessLabel: string = remaining === 1 ? "guess" : "guesses";
      this.view.status.textContent = `Not quite. ${remaining} ${guessLabel} remaining.`;
    }
  }

  /**
   * Ends the round after a correct guess or exhausted attempts.
   * @param isCorrect Whether the last guess found the right octave.
   */
  private finishRound(isCorrect: boolean): void {
    this.roundOver = true;
    this.stopPlayback();
    this.setKeyboardDisabled(true);
    this.view.replayButton.hidden = true;
    this.view.hintButton.disabled = true;
    this.renderGuesses();
    this.markTargetKey();
    const noteText: string = midiNoteName(this.targetNote);
    this.view.details.replaceChildren(this.createAnswerDetails(noteText));
    if (isCorrect) {
      const octaveCorrectGuessCount: number = this.guesses.filter(
        (guess: OctaveGuess): boolean => guess.isCorrect,
      ).length;
      const correctKey: boolean =
        this.guesses.some(
          (guess: OctaveGuess): boolean =>
            guess.isCorrect &&
            midiOctave(guess.pressedNote) === this.targetOctave &&
            guess.pressedNote % PITCH_CLASS_COUNT === this.targetPitchClass,
        );
      const points: number = octaveCorrectGuessCount > 0 ? 1 + (correctKey ? 1 : 0) : 0;
      const round: RoundStats = {
        wrongGuesses: this.guesses.filter(
          (guess: OctaveGuess): boolean => !guess.isCorrect,
        ).length,
        correctGuesses: octaveCorrectGuessCount,
        points,
      };
      this.stats.recordRound(round);
      for (const effect of this.winEffects) {
        effect.trigger(localize("Correct!"));
      }
      this.view.status.textContent = `Correct! The note was ${noteText}.`;
    } else {
      const round: RoundStats = {
        wrongGuesses: this.guesses.length,
        correctGuesses: 0,
        points: 0,
      };
      this.stats.recordRound(round);
      this.view.status.textContent = `No guesses left. The note was ${noteText}.`;
    }
    this.view.scoreOutput.textContent = `Score: ${this.stats.summary().points}`;
    this.view.nextRoundButton.textContent = localize(
      this.roundNumber >= this.roundsAllowed ? "End game" : "Next round",
    );
    this.view.nextRoundButton.hidden = false;
  }

  private endGame(): void {
    const summaryView: EndGameView = new EndGameView(this.stats.summary());
    this.resetGame();
    this.view.settingsPanel.hidden = true;
    this.view.gamePanel.hidden = true;
    this.endGameView = summaryView;
    this.view.element.append(this.endGameView.element);
  }

  /**
   * Colors the pressed piano key green for a correct octave or red otherwise.
   * @param pressedNote The MIDI note of the pressed keyboard key.
   * @param isCorrect Whether the pressed key's octave matched the target.
   */
  private markGuessedKey(pressedNote: number, isCorrect: boolean): void {
    const key: HTMLButtonElement | null =
      this.view.keyboardContainer.querySelector<HTMLButtonElement>(
        `[aria-label="${midiNoteName(pressedNote)}"]`,
      );
    if (!key) {
      return;
    }
    key.classList.remove(
      "guess-feedback--correct",
      "guess-feedback--incorrect",
      "octave-target-key",
    );
    key.classList.add(
      isCorrect ? "guess-feedback--correct" : "guess-feedback--incorrect",
    );
    if (isCorrect) {
      this.markTargetKey();
    }
  }

  private markTargetKey(): void {
    const targetNote: number = octavePitchMidi(
      this.targetOctave,
      this.targetPitchClass,
    );
    const targetKey: HTMLButtonElement | null =
      this.view.keyboardContainer.querySelector<HTMLButtonElement>(
        `[aria-label="${midiNoteName(targetNote)}"]`,
      );
    targetKey?.classList.add("octave-target-key");
  }

  private createAnswerDetails(noteText: string): HTMLParagraphElement {
    const paragraph: HTMLParagraphElement = document.createElement("p");
    paragraph.textContent = `The note was ${noteText} in octave ${this.targetOctave}.`;
    return paragraph;
  }

  private renderGuesses(): void {
    const items: HTMLLIElement[] = this.guesses.map(
      (guess: OctaveGuess): HTMLLIElement => {
        const item: HTMLLIElement = document.createElement("li");
        const button: HTMLButtonElement = document.createElement("button");
        button.type = "button";
        button.className = "btn btn-outline-secondary";
        button.textContent = midiNoteName(guess.playedNote);
        button.disabled = true;
        setGuessFeedback(button, guess.isCorrect);
        item.append(button);
        return item;
      },
    );
    this.view.guessList.replaceChildren(...items);
  }

  private useHint(): void {
    if (!this.gameActive || this.roundOver) {
      return;
    }
    const availableOctaves: number[] =
      this.view.octaveFieldset.selectedOctaves().filter(
        (octave: number): boolean => !this.removedHintOctaves.has(octave),
      );
    const removableOctaves: number[] = availableOctaves.filter(
      (octave: number): boolean => octave !== this.targetOctave,
    );
    if (removableOctaves.length === 0 || !this.hints.use()) {
      return;
    }
    const removedOctave: number | undefined =
      removableOctaves[Math.floor(Math.random() * removableOctaves.length)];
    if (removedOctave === undefined) {
      return;
    }
    this.removedHintOctaves.add(removedOctave);
    this.applyHintRemoval();
    this.view.status.textContent =
      `Hint: octave ${removedOctave} removed.`;
    this.hints.updateView();
  }

  private applyHintRemoval(): void {
    for (const octave of this.removedHintOctaves) {
      for (let pitchClass = 0; pitchClass < PITCH_CLASS_COUNT; pitchClass += 1) {
        const key: HTMLButtonElement | null =
          this.view.keyboardContainer.querySelector<HTMLButtonElement>(
            `[aria-label="${midiNoteName(octavePitchMidi(octave, pitchClass))}"]`,
          );
        if (key) {
          key.hidden = true;
          key.disabled = true;
        }
      }
    }
  }

  private applyUnselectedSettingOctaves(selectedOctaves?: readonly number[]): void {
    if (selectedOctaves !== undefined) {
      const selected: Set<number> = new Set<number>(selectedOctaves);
      this.unselectedSettingOctaves.clear();
      for (let octave = LOWEST_GAME_OCTAVE; octave <= HIGHEST_GAME_OCTAVE; octave += 1) {
        if (!selected.has(octave)) {
          this.unselectedSettingOctaves.add(octave);
        }
      }
    }
    for (const octave of this.unselectedSettingOctaves) {
      for (let pitchClass = 0; pitchClass < PITCH_CLASS_COUNT; pitchClass += 1) {
        const key: HTMLButtonElement | null =
          this.view.keyboardContainer.querySelector<HTMLButtonElement>(
            `[aria-label="${midiNoteName(octavePitchMidi(octave, pitchClass))}"]`,
          );
        if (key) {
          key.hidden = true;
          key.disabled = true;
        }
      }
    }
  }

  private restoreHintKeys(): void {
    this.view.keyboardContainer
      .querySelectorAll<HTMLButtonElement>(".piano-key")
      .forEach((key: HTMLButtonElement): void => {
        key.hidden = false;
        key.disabled = false;
      });
  }

  private setKeyboardDisabled(disabled: boolean): void {
    this.view.keyboardContainer
      .querySelectorAll<HTMLButtonElement>(".piano-key")
      .forEach((key: HTMLButtonElement): void => {
        key.disabled = disabled;
      });
  }

  private updateAttemptsOutput(): void {
    this.view.attemptsOutput.textContent =
      `Guesses used: ${this.guesses.length} / ${this.guessesAllowed}`;
  }

  private updateHintsOutput(): void {
    this.view.hintsOutput.textContent =
      `Hints used: ${this.hints.hintsUsed} / ${this.hints.hintsAllowed}`;
    const availableOctaves: number[] =
      this.view.octaveFieldset.selectedOctaves().filter(
        (octave: number): boolean => !this.removedHintOctaves.has(octave),
      );
    const hasRemovableOctave: boolean = availableOctaves.some(
      (octave: number): boolean => octave !== this.targetOctave,
    );
    this.view.hintButton.disabled =
      !this.gameActive ||
      this.roundOver ||
      !this.hints.hintsAllowed ||
      this.hints.hintsUsed >= this.hints.hintsAllowed ||
      !hasRemovableOctave;
  }

  private showPlaybackError(error: unknown): void {
    const message: string = error instanceof Error ? error.message : String(error);
    this.view.status.textContent = `Unable to play note: ${message}`;
  }

  private stopPlayback(): void {
    this.playbackToken += 1;
    if (this.playbackTimeout !== undefined) {
      window.clearTimeout(this.playbackTimeout);
      this.playbackTimeout = undefined;
    }
    this.playbackVoice?.release();
    this.playbackVoice = undefined;
  }
}
