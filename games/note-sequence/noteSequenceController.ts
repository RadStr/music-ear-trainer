import type { Envelope, PlayingAudio } from "../../audio/types";
import { ConfettiEffect } from "../../effects/ConfettiEffect";
import { ExplodingTextEffect } from "../../effects/ExplodingTextEffect";
import type { Effect } from "../../effects/Effect";
import { midiNoteName, renderKeyboard } from "../../keyboard";
import { evaluateGuess, setGuessFeedback } from "../guessFeedback";
import type { NoteSequenceView } from "./noteSequenceView";
import { DefaultHints, type Hints } from "../hints";
import { DefaultGameStats, type GameStats } from "../gameStats";
import { localize } from "../../localization";
import { RoundLimit } from "../roundLimit";
import { EndGameView } from "../endGameView";

const FIRST_GAME_NOTE: number = 60;
const GAME_KEY_COUNT: number = 25;
const NOTE_DURATION_SECONDS: number = 0.5;
const MIN_RANDOM_DURATION_SECONDS: number = 0.3;
const RANDOM_DURATION_RANGE_SECONDS: number = 0.5;
const NOTE_GAP_MILLISECONDS: number = 180;
const GAME_ENVELOPE: Envelope = {
  attack: 0.005,
  decay: 0,
  sustain: 1,
  release: 0.01,
};

export class NoteSequenceController {
  private readonly view: NoteSequenceView;
  private readonly hints: Hints;
  private readonly stats: GameStats;
  private readonly playNote: (midiNote: number, envelope: Envelope) => PlayingAudio;
  private readonly roundLimit: RoundLimit = new RoundLimit();
  private endGameView: EndGameView | undefined;
  private readonly winEffects: readonly Effect[] = [
    new ConfettiEffect(),
    new ExplodingTextEffect(),
  ];
  private readonly keyboardVoices: Map<number, PlayingAudio> = new Map<number, PlayingAudio>();
  private sequence: number[] = [];
  private durations: number[] = [];
  private guess: number[] = [];
  private submitted: boolean = false;
  private gameActive: boolean = false;
  private failedGuesses: number = 0;
  private failureLimit: number = 3;
  private playbackToken: number = 0;
  private playbackTimeout: number | undefined;
  private playbackVoice: PlayingAudio | undefined;
  private gestureGuessIndex: number | undefined;

  /**
   * Creates the note sequence game controller and wires its game controls.
   * @param view The note sequence view that owns settings and game controls.
   * @param playNote Starts an audio voice for a MIDI note and envelope.
   */
  constructor(
    view: NoteSequenceView,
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
    this.stats = statsImplementation ?? new DefaultGameStats();

    this.view.form.addEventListener("submit", (event: SubmitEvent): void => {
      event.preventDefault();
      this.startGame();
    });
    this.view.startNewGameButton.addEventListener("click", (): void => {
      this.resetGame();
    });
    this.view.replayButton.addEventListener("click", (_event: MouseEvent): void => {
      this.playSequence();
    });
    this.view.hintButton.addEventListener("click", (): void => {
      this.useHint();
    });
    this.view.playMySequenceButton.addEventListener("click", (_event: MouseEvent): void => {
      this.playMySequence();
    });
    this.view.finishButton.addEventListener("click", (_event: MouseEvent): void => {
      this.finishGuess();
    });
    this.view.resetButton.addEventListener("click", (_event: MouseEvent): void => {
      this.resetGuess();
    });
    this.view.nextRoundButton.addEventListener("click", (_event: MouseEvent): void => {
      if (this.roundLimit.complete) {
        this.endGame();
      } else {
        this.startGame(false);
      }
    });

    renderKeyboard(
      this.view.keyboardContainer,
      GAME_KEY_COUNT,
      {
        onPress: (midiNote: number): void => this.pressGuessKey(midiNote),
        onRelease: (midiNote: number): void => this.releaseKeyboardVoice(midiNote),
        onHover: (): void => {},
        onLeave: (): void => {},
      },
      FIRST_GAME_NOTE,
    );
    this.view.keyboardContainer
      .querySelectorAll<HTMLButtonElement>(".piano-key")
      .forEach((key: HTMLButtonElement): void => {
        key.disabled = true;
      });

  }

  /**
   * Clears every sequence-game state and restores the selection-ready view.
   */
  resetGame(): void {
    this.stats.reset();
    this.gameActive = false;
    this.endGameView?.element.remove();
    this.endGameView = undefined;
    this.stopPlayback();
    this.releaseKeyboardVoices();
    this.sequence = [];
    this.durations = [];
    this.guess = [];
    this.submitted = false;
    this.failedGuesses = 0;
    this.failureLimit = this.view.failureLimitInput.valueAsNumber || 3;
    this.hints.reset(this.view.hintLimitInput.valueAsNumber || 0);
    this.view.gamePanel.hidden = true;
    this.view.settingsPanel.hidden = false;
    this.view.form.hidden = false;
    this.view.startNewGameButton.hidden = true;
    this.view.status.textContent = "";
    this.view.noteCountInput.setCustomValidity("");
    this.view.failureLimitInput.setCustomValidity("");
    this.view.hintLimitInput.setCustomValidity("");
    this.view.replayButton.hidden = false;
    this.view.replayButton.disabled = true;
    this.view.hintButton.disabled = true;
    this.view.playMySequenceButton.hidden = false;
    this.view.playMySequenceButton.disabled = true;
    this.view.finishButton.hidden = false;
    this.view.finishButton.disabled = true;
    this.view.resetButton.hidden = false;
    this.view.resetButton.disabled = true;
    this.view.nextRoundButton.hidden = true;
    this.view.nextRoundButton.textContent = localize("Next round");
    this.setKeyboardDisabled(true);
    this.updateAttemptsOutput();
    this.hints.updateView();
    this.renderGuess();
  }

  /**
   * Validates settings, starts a clean round, and plays the generated sequence.
   */
  private startGame(resetRounds: boolean = true): void {
    const noteCount: number = this.view.noteCountInput.valueAsNumber;
    if (!Number.isInteger(noteCount) || noteCount < 1 || noteCount > 20) {
      this.showSettingsForValidation();
      this.view.noteCountInput.setCustomValidity(
        localize("Enter a whole number from 1 to 20."),
      );
      this.view.noteCountInput.reportValidity();
      return;
    }
    this.view.noteCountInput.setCustomValidity("");

    const failureLimit: number = this.view.failureLimitInput.valueAsNumber;
    if (!Number.isInteger(failureLimit) || failureLimit < 1 || failureLimit > 10) {
      this.showSettingsForValidation();
      this.view.failureLimitInput.setCustomValidity(
        localize("Enter a whole number from 1 to 10."),
      );
      this.view.failureLimitInput.reportValidity();
      return;
    }
    this.view.failureLimitInput.setCustomValidity("");

    const hintsAllowed: number = this.view.hintLimitInput.valueAsNumber;
    if (!Number.isInteger(hintsAllowed) || hintsAllowed < 0 || hintsAllowed > 10) {
      this.showSettingsForValidation();
      this.view.hintLimitInput.setCustomValidity(
        localize("Enter a whole number from 0 to 10."),
      );
      this.view.hintLimitInput.reportValidity();
      return;
    }
    this.view.hintLimitInput.setCustomValidity("");
    if (resetRounds) {
      if (!this.roundLimit.reset(this.view.roundLimitInput)) {
        return;
      }
      if (!this.roundLimit.startRound()) {
        return;
      }
    } else if (!this.roundLimit.startRound()) {
      return;
    }

    this.stopPlayback();
    this.releaseKeyboardVoices();
    this.sequence = Array.from({ length: noteCount }, (): number =>
      FIRST_GAME_NOTE + Math.floor(Math.random() * GAME_KEY_COUNT),
    );
    this.durations = this.sequence.map((): number =>
      this.view.randomizeLengthsInput.checked
        ? MIN_RANDOM_DURATION_SECONDS + Math.random() * RANDOM_DURATION_RANGE_SECONDS
        : NOTE_DURATION_SECONDS,
    );
    this.failureLimit = failureLimit;
    this.hints.reset(hintsAllowed);
    this.failedGuesses = 0;
    this.gameActive = true;
    this.guess = [];
    this.submitted = false;
    this.view.form.hidden = true;
    this.view.startNewGameButton.hidden = false;
    this.view.gamePanel.hidden = false;
    this.view.replayButton.disabled = false;
    this.view.replayButton.hidden = false;
    this.view.playMySequenceButton.hidden = false;
    this.view.finishButton.disabled = false;
    this.view.finishButton.hidden = false;
    this.view.resetButton.disabled = false;
    this.view.resetButton.hidden = false;
    this.view.nextRoundButton.hidden = true;
    this.view.nextRoundButton.textContent = localize("Next round");
    this.setKeyboardDisabled(false);
    this.updateAttemptsOutput();
    this.hints.updateView();
    this.renderGuess();
    this.playSequence();
  }

  private playSequence(): void {
    this.playNotes(
      this.sequence,
      this.durations,
      "Listen to the sequence…",
      "Your turn. Play the notes in order.",
    );
  }

  private playMySequence(): void {
    const notes: number[] = [...this.guess];
    const durations: number[] = notes.map(
      (_midiNote: number, index: number): number =>
        this.durations[index] ?? NOTE_DURATION_SECONDS,
    );
    this.playNotes(
      notes,
      durations,
      "Playing your sequence…",
      "Your sequence finished.",
    );
  }

  private playNotes(
    notes: readonly number[],
    durations: readonly number[],
    startMessage: string,
    endMessage: string,
  ): void {
    if (notes.length === 0) {
      return;
    }
    this.stopPlayback();
    this.view.status.textContent = startMessage;
    this.playNoteAt(0, this.playbackToken, notes, durations, endMessage);
  }

  /**
   * Plays a note list recursively, stopping old playback and scheduling gaps between notes.
   * @param index The index of the note that should start next.
   * @param token The lifecycle token that prevents stale playback callbacks.
   * @param notes The MIDI notes to play.
   * @param durations The duration of each note.
   * @param endMessage The status text to show after the sequence.
   */
  private playNoteAt(
    index: number,
    token: number,
    notes: readonly number[],
    durations: readonly number[],
    endMessage: string,
  ): void {
    if (token !== this.playbackToken) {
      return;
    }
    if (index >= notes.length) {
      this.view.status.textContent = endMessage;
      return;
    }

    const midiNote: number | undefined = notes[index];
    const duration: number | undefined = durations[index];
    if (midiNote === undefined || duration === undefined) {
      return;
    }

    const voice: PlayingAudio = this.playNote(midiNote, GAME_ENVELOPE);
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
          this.playbackTimeout = window.setTimeout((): void => {
            this.playNoteAt(index + 1, token, notes, durations, endMessage);
          }, NOTE_GAP_MILLISECONDS);
        }, duration * 1000);
      })
      .catch((error: unknown): void => {
        if (token === this.playbackToken) {
          const message: string = error instanceof Error ? error.message : String(error);
          this.view.status.textContent = `Unable to play note: ${message}`;
        }
      });
  }

  private pressGuessKey(midiNote: number): void {
    const voice: PlayingAudio = this.playNote(midiNote, GAME_ENVELOPE);
    this.keyboardVoices.set(midiNote, voice);
    void voice.ready.catch((error: unknown): void => {
      const message: string = error instanceof Error ? error.message : String(error);
      this.view.status.textContent = `Unable to play note: ${message}`;
    });
    if (this.gameActive && !this.submitted) {
      if (this.gestureGuessIndex === undefined) {
        this.gestureGuessIndex = this.guess.length;
        this.guess.push(midiNote);
      } else {
        this.guess[this.gestureGuessIndex] = midiNote;
      }
      this.renderGuess();
    }
  }

  /**
   * Stops playback, evaluates the submitted sequence guess, and updates round state.
   */
  private finishGuess(): void {
    if (!this.gameActive || this.submitted) {
      return;
    }
    this.stopPlayback();
    this.submitted = true;
    const isCorrect: boolean = evaluateGuess(
      this.guess,
      this.sequence,
      "ordered",
    ).isCorrect;
    if (!isCorrect) {
      this.failedGuesses += 1;
    }

    const gameFinished: boolean = isCorrect || this.failedGuesses >= this.failureLimit;
    if (gameFinished) {
      this.gameActive = false;
      this.view.replayButton.hidden = true;
      this.view.playMySequenceButton.hidden = true;
      this.view.resetButton.hidden = true;
      this.view.finishButton.hidden = true;
      this.view.nextRoundButton.hidden = false;
      this.view.nextRoundButton.textContent = localize(
        this.roundLimit.complete ? "End game" : "Next round",
      );
      this.stats.recordRound({
        wrongGuesses: this.failedGuesses,
        correctGuesses: isCorrect ? 1 : 0,
        points: isCorrect ? 1 : 0,
      });
    }

    this.setKeyboardDisabled(true);
    this.view.finishButton.disabled = true;
    this.view.resetButton.disabled = gameFinished;
    this.updateAttemptsOutput();
    this.renderGuess();
    if (isCorrect) {
      for (const effect of this.winEffects) {
        effect.trigger(localize("Correct!"));
      }
      this.view.status.textContent = "Correct! You got the whole sequence.";
    } else if (gameFinished) {
      this.view.status.textContent = localize(
        "No guesses left. Review the sequence, then continue when ready.",
      );
    } else {
      this.view.status.textContent =
        "Not quite. Reset keys to enter another guess.";
    }
    this.hints.updateView();
  }

  private useHint(): void {
    if (!this.gameActive || !this.hints.use()) {
      return;
    }
    this.hints.updateView();
    window.alert(localize("TODO: to be implemented"));
  }

  private resetGuess(): void {
    if (!this.gameActive) {
      return;
    }
    this.stopPlayback();
    this.gestureGuessIndex = undefined;
    this.submitted = false;
    this.guess = [];
    this.view.finishButton.disabled = false;
    this.view.resetButton.disabled = false;
    this.setKeyboardDisabled(false);
    this.renderGuess();
    const remainingFailures: number = this.failureLimit - this.failedGuesses;
    const guessLabel: string = remainingFailures === 1 ? "guess" : "guesses";
    this.view.status.textContent = `Guess cleared. ${remainingFailures} failed ${guessLabel} remaining.`;
  }

  private renderGuess(): void {
    this.view.playMySequenceButton.disabled = this.guess.length === 0;
    const feedback = this.submitted
      ? evaluateGuess(this.guess, this.sequence, "ordered")
      : undefined;
    const items: HTMLLIElement[] = this.guess.map(
      (midiNote: number, index: number): HTMLLIElement => {
        const item: HTMLLIElement = document.createElement("li");
        const removeButton: HTMLButtonElement = document.createElement("button");
        removeButton.type = "button";
        removeButton.className = "btn btn-outline-secondary";
        removeButton.textContent = `${index + 1}. ${midiNoteName(midiNote)}`;
        removeButton.setAttribute("aria-label", `Remove note ${index + 1}, ${midiNoteName(midiNote)}`);
        removeButton.disabled = this.submitted;
        if (feedback) {
          setGuessFeedback(removeButton, feedback.noteIsCorrect[index] === true);
        }
        removeButton.addEventListener("click", (_event: MouseEvent): void => {
          if (this.submitted) {
            return;
          }
          this.guess.splice(index, 1);
          this.renderGuess();
        });
        item.append(removeButton);
        return item;
      },
    );
    this.view.guessList.replaceChildren(...items);
  }

  private showSettingsForValidation(): void {
    this.view.form.hidden = false;
    this.view.startNewGameButton.hidden = true;
  }

  /**
   * Stops the completed game and presents its summary.
   */
  private endGame(): void {
    const summaryView: EndGameView = new EndGameView(this.stats.summary());
    this.resetGame();
    this.view.settingsPanel.hidden = true;
    this.view.gamePanel.hidden = true;
    this.endGameView = summaryView;
    this.view.element.append(this.endGameView.element);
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
      `Failed guesses: ${this.failedGuesses} / ${this.failureLimit}`;
  }

  private updateHintsOutput(): void {
    this.view.hintsOutput.textContent =
      `Hints used: ${this.hints.hintsUsed} / ${this.hints.hintsAllowed}`;
    this.view.hintButton.disabled =
      !this.hints.hintsAllowed || this.hints.hintsUsed >= this.hints.hintsAllowed;
    this.view.hintButton.disabled =
      !this.gameActive || this.view.hintButton.disabled;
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

  private releaseKeyboardVoice(midiNote: number): void {
    this.keyboardVoices.get(midiNote)?.release();
    this.keyboardVoices.delete(midiNote);
    if (this.keyboardVoices.size === 0) {
      this.gestureGuessIndex = undefined;
    }
  }

  private releaseKeyboardVoices(): void {
    for (const voice of this.keyboardVoices.values()) {
      voice.release();
    }
    this.keyboardVoices.clear();
    this.gestureGuessIndex = undefined;
  }

}
