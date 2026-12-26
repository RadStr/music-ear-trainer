import type { Envelope, PlayingAudio } from "../../audio/types";
import { ConfettiEffect } from "../../effects/ConfettiEffect";
import { ExplodingTextEffect } from "../../effects/ExplodingTextEffect";
import type { Effect } from "../../effects/Effect";
import { midiNoteName } from "../../keyboard";
import { setGuessFeedback } from "../guessFeedback";
import {
  everyGameOctave,
  octaveFirstMidi,
} from "../octaveRange";
import type { ComparisonAnswer, LowerHigherView } from "./lowerHigherView";
import { DefaultGameStats, type GameStats } from "../gameStats";
import { localize } from "../../localization";
import { RoundLimit } from "../roundLimit";

const NOTE_DURATION_SECONDS: number = 0.7;
const NOTE_GAP_MILLISECONDS: number = 350;
const SAME_NOTE_CHANCE: number = 0.15;
const GAME_ENVELOPE: Envelope = {
  attack: 0.005,
  decay: 0,
  sustain: 1,
  release: 0.03,
};

/** Runs the lower/higher game: two random notes and a three-way comparison answer. */
export class LowerHigherController {
  private readonly view: LowerHigherView;
  private readonly playNote: (midiNote: number, envelope: Envelope) => PlayingAudio;
  private readonly stats: GameStats;
  private readonly winEffects: readonly Effect[] = [
    new ConfettiEffect(),
    new ExplodingTextEffect(),
  ];
  private firstNote: number = 0;
  private secondNote: number = 0;
  private gameActive: boolean = false;
  private answered: boolean = false;
  private failedGuesses: number = 0;
  private failureLimit: number = 3;
  private playbackToken: number = 0;
  private playbackTimeout: number | undefined;
  private playbackVoice: PlayingAudio | undefined;
  private readonly roundLimit: RoundLimit = new RoundLimit();

  /**
   * Creates the lower/higher controller and wires its game controls.
   * @param view The lower/higher view that owns settings and answer controls.
   * @param playNote Starts an audio voice for a MIDI note and envelope.
   */
  constructor(
    view: LowerHigherView,
    playNote: (midiNote: number, envelope: Envelope) => PlayingAudio,
    statsImplementation?: GameStats,
  ) {
    this.view = view;
    this.playNote = playNote;
    this.stats = statsImplementation ?? new DefaultGameStats();

    this.view.form.addEventListener("submit", (event: SubmitEvent): void => {
      event.preventDefault();
      this.startGame();
    });
    this.view.startNewGameButton.addEventListener("click", (): void => {
      this.resetGame();
    });
    this.view.replayButton.addEventListener("click", (): void => this.playTarget());
    this.view.nextRoundButton.addEventListener("click", (): void => this.startRound());
    this.view.backButton.addEventListener("click", (): void => {
      this.resetGame();
    });
    for (const { answer, button } of this.view.answerButtons) {
      button.addEventListener("click", (): void => this.submitAnswer(answer));
    }
  }

  /**
   * Clears every lower/higher state and restores the settings view.
   */
  resetGame(): void {
    this.stats.reset();
    this.gameActive = false;
    this.stopPlayback();
    this.firstNote = 0;
    this.secondNote = 0;
    this.answered = false;
    this.failedGuesses = 0;
    this.failureLimit = this.view.failureLimitInput.valueAsNumber || 3;
    this.roundLimit.reset(this.view.roundLimitInput);
    this.view.gamePanel.hidden = true;
    this.view.form.hidden = false;
    this.view.startNewGameButton.hidden = true;
    this.view.settingsStatus.textContent = "";
    this.view.failureLimitInput.setCustomValidity("");
    this.view.replayButton.hidden = false;
    this.view.replayButton.disabled = true;
    this.view.nextRoundButton.hidden = true;
    for (const { button } of this.view.answerButtons) {
      button.disabled = true;
      button.classList.remove("guess-feedback--correct", "guess-feedback--incorrect");
    }
    this.view.status.textContent = "";
    this.view.details.replaceChildren();
    this.updateAttemptsOutput();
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

    const failureLimit: number = this.view.failureLimitInput.valueAsNumber;
    if (!Number.isInteger(failureLimit) || failureLimit < 1 || failureLimit > 10) {
      this.view.failureLimitInput.setCustomValidity(
        localize("Enter a whole number from 1 to 10."),
      );
      this.view.failureLimitInput.reportValidity();
      return;
    }
    this.view.failureLimitInput.setCustomValidity("");

    this.failureLimit = failureLimit;
    if (!this.roundLimit.reset(this.view.roundLimitInput)) {
      return;
    }
    this.failedGuesses = 0;
    this.gameActive = true;
    this.view.form.hidden = true;
    this.view.startNewGameButton.hidden = false;
    this.view.gamePanel.hidden = false;
    this.updateAttemptsOutput();
    this.startRound();
  }

  /**
   * Starts one round: picks two notes, resets the answer buttons, and plays them.
   */
  private startRound(): void {
    if (!this.gameActive) {
      return;
    }
    if (!this.roundLimit.startRound()) {
      return;
    }
    this.stopPlayback();
    this.answered = false;
    const octaves: number[] = this.view.octaveFieldset.selectedOctaves();
    const pool: number[] = (octaves.length > 0 ? octaves : everyGameOctave()).flatMap(
      (octave: number): number[] =>
        Array.from({ length: 12 }, (_: undefined, index: number): number =>
          octaveFirstMidi(octave) + index,
        ),
    );
    const first: number | undefined = pool[Math.floor(Math.random() * pool.length)];
    let second: number | undefined = pool[Math.floor(Math.random() * pool.length)];
    if (first === undefined || second === undefined) {
      return;
    }
    if (Math.random() >= SAME_NOTE_CHANCE) {
      while (second === first) {
        second = pool[Math.floor(Math.random() * pool.length)];
      }
    }
    if (second === undefined) {
      return;
    }
    this.firstNote = first;
    this.secondNote = second;
    this.view.status.textContent = "";
    this.view.details.replaceChildren();
    this.view.replayButton.disabled = false;
    this.view.replayButton.hidden = false;
    this.view.nextRoundButton.hidden = true;
    for (const { button } of this.view.answerButtons) {
      button.disabled = false;
      button.classList.remove("guess-feedback--correct", "guess-feedback--incorrect");
    }
    this.playTarget();
  }

  private playTarget(): void {
    if (this.firstNote === 0 && this.secondNote === 0) {
      return;
    }
    this.stopPlayback();
    this.view.status.textContent = "Listen to the two notes…";
    this.playNoteAt(this.firstNote, this.playbackToken, 0);
  }

  /**
   * Plays one of the two target notes and schedules the other after a gap.
   * @param midiNote The MIDI note to play now.
   * @param token The lifecycle token for the current playback.
   * @param noteIndex Whether this is the first (0) or second (1) note.
   */
  private playNoteAt(midiNote: number, token: number, noteIndex: number): void {
    if (token !== this.playbackToken) {
      return;
    }
    let voice: PlayingAudio;
    try {
      voice = this.playNote(midiNote, GAME_ENVELOPE);
    } catch (error: unknown) {
      this.showPlaybackError(error);
      return;
    }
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
          if (noteIndex === 0) {
            this.playbackTimeout = window.setTimeout((): void => {
              this.playNoteAt(this.secondNote, token, 1);
            }, NOTE_GAP_MILLISECONDS);
          } else {
            this.view.status.textContent =
              "Your turn. Is the first note lower, the same, or higher?";
          }
        }, NOTE_DURATION_SECONDS * 1000);
      })
      .catch((error: unknown): void => {
        if (token === this.playbackToken) {
          this.stopPlayback();
          this.showPlaybackError(error);
        }
      });
  }

  /**
   * Evaluates the chosen comparison, marks the answers, and finishes the round.
   * @param answer The comparison the player selected.
   */
  private submitAnswer(answer: ComparisonAnswer): void {
    if (!this.gameActive || this.answered) {
      return;
    }
    this.stopPlayback();
    this.answered = true;
    const correct: ComparisonAnswer = this.targetComparison();
    const isCorrect: boolean = answer === correct;
    for (const { answer: candidate, button } of this.view.answerButtons) {
      button.disabled = true;
      if (candidate === answer) {
        setGuessFeedback(button, isCorrect);
      } else if (candidate === correct) {
        setGuessFeedback(button, true);
      }
    }
    if (!isCorrect) {
      this.failedGuesses += 1;
    }
    this.updateAttemptsOutput();
    this.renderAnswerDetails();
    if (isCorrect) {
      for (const effect of this.winEffects) {
        effect.trigger(localize("Correct!"));
      }
    }
    if (this.failedGuesses >= this.failureLimit) {
      this.gameActive = false;
      this.view.replayButton.hidden = true;
      this.view.status.textContent = isCorrect
        ? "Correct! Well done."
        : "No guesses left. Start a new game when ready.";
    } else {
      this.view.nextRoundButton.hidden = this.roundLimit.complete;
      this.view.status.textContent = isCorrect
        ? "Correct! Well done."
        : `Not quite. The first note is ${this.comparisonText(correct)} the second.`;
    }
  }

  private targetComparison(): ComparisonAnswer {
    if (this.firstNote < this.secondNote) {
      return "lower";
    }
    if (this.firstNote > this.secondNote) {
      return "higher";
    }
    return "same";
  }

  private comparisonText(answer: ComparisonAnswer): string {
    return answer === "lower"
      ? "lower than"
      : answer === "higher"
        ? "higher than"
        : "the same as";
  }

  private renderAnswerDetails(): void {
    const details: HTMLParagraphElement = document.createElement("p");
    details.textContent =
      `The first note was ${midiNoteName(this.firstNote)} and the second note was ` +
      `${midiNoteName(this.secondNote)}. The first note is ` +
      `${this.comparisonText(this.targetComparison())} the second.`;
    this.view.details.replaceChildren(details);
  }

  private updateAttemptsOutput(): void {
    this.view.attemptsOutput.textContent =
      `Failed guesses: ${this.failedGuesses} / ${this.failureLimit}`;
  }

  private showPlaybackError(error: unknown): void {
    const message: string = error instanceof Error ? error.message : String(error);
    this.view.status.textContent = `Unable to play notes: ${message}`;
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
