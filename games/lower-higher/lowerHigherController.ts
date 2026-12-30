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
import type {
  ComparisonAnswer,
  LowerHigherAnswerRowView,
  LowerHigherView,
} from "./lowerHigherView";
import {
  DefaultGameStats,
  type GameStats,
} from "../gameStats";
import { localize } from "../../localization";
import { RoundLimit } from "../roundLimit";
import { EndGameView } from "../endGameView";

const NOTE_DURATION_SECONDS: number = 0.7;
const NOTE_GAP_MILLISECONDS: number = 350;
const SAME_NOTE_CHANCE: number = 0.15;
const GAME_ENVELOPE: Envelope = {
  attack: 0.005,
  decay: 0,
  sustain: 1,
  release: 0.03,
};

function formatScore(score: number): string {
  return String(Number(score.toFixed(2)));
}

/** Runs lower/higher comparisons across a random sequence of notes. */
export class LowerHigherController {
  private readonly view: LowerHigherView;
  private readonly playNote: (midiNote: number, envelope: Envelope) => PlayingAudio;
  private readonly stats: GameStats;
  private readonly winEffects: readonly Effect[] = [
    new ConfettiEffect(),
    new ExplodingTextEffect(),
  ];
  private targetNotes: number[] = [];
  private answerRows: LowerHigherAnswerRowView[] = [];
  private answeredComparisons: boolean[] = [];
  private correctComparisons: number = 0;
  private gameActive: boolean = false;
  private roundComplete: boolean = false;
  private roundNumber: number = 0;
  private roundsAllowed: number = 5;
  private notesPerRound: number = 2;
  private endGameView: EndGameView | undefined;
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
    this.view.nextRoundButton.addEventListener("click", (): void => {
      if (this.roundLimit.complete) {
        this.endGame();
      } else {
        this.startRound();
      }
    });
  }

  /**
   * Clears every lower/higher state and restores the settings view.
   */
  resetGame(): void {
    this.stats.reset();
    this.gameActive = false;
    this.endGameView?.element.remove();
    this.endGameView = undefined;
    this.stopPlayback();
    this.targetNotes = [];
    this.answerRows = [];
    this.answeredComparisons = [];
    this.correctComparisons = 0;
    this.roundComplete = false;
    this.roundNumber = 0;
    this.roundsAllowed = 5;
    this.notesPerRound = 2;
    this.roundLimit.reset(this.view.roundLimitInput);
    this.view.noteCountInput.setCustomValidity("");
    this.view.settingsPanel.hidden = false;
    this.view.gamePanel.hidden = true;
    this.view.form.hidden = false;
    this.view.startNewGameButton.hidden = true;
    this.view.settingsStatus.textContent = "";
    this.view.replayButton.hidden = false;
    this.view.replayButton.disabled = true;
    this.view.nextRoundButton.hidden = true;
    this.view.nextRoundButton.textContent = localize("Next round");
    this.view.answerRowsContainer.replaceChildren();
    this.view.status.textContent = "";
    this.view.details.replaceChildren();
    this.view.roundOutput.textContent = localize("Round: 0 / 0");
    this.view.scoreOutput.textContent = localize("Score: 0");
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

    const notesPerRound: number = this.view.noteCountInput.valueAsNumber;
    if (!Number.isInteger(notesPerRound) || notesPerRound < 2 || notesPerRound > 20) {
      this.view.noteCountInput.setCustomValidity(
        localize("Enter a whole number from 2 to 20."),
      );
      this.view.noteCountInput.reportValidity();
      return;
    }
    this.view.noteCountInput.setCustomValidity("");

    if (!this.roundLimit.reset(this.view.roundLimitInput)) {
      return;
    }
    this.notesPerRound = notesPerRound;
    this.roundsAllowed = this.view.roundLimitInput.valueAsNumber;
    this.roundNumber = 0;
    this.stats.reset();
    this.gameActive = true;
    this.view.form.hidden = true;
    this.view.startNewGameButton.hidden = false;
    this.view.gamePanel.hidden = false;
    this.view.roundOutput.textContent = localize(
      `Round: 0 / ${this.roundsAllowed}`,
    );
    this.view.scoreOutput.textContent = localize("Score: 0");
    this.startRound();
  }

  /**
   * Starts a round by picking its notes, creating comparison rows, and playing the sequence.
   */
  private startRound(): void {
    if (!this.gameActive) {
      return;
    }
    if (!this.roundLimit.startRound()) {
      return;
    }
    this.roundNumber += 1;
    this.stopPlayback();
    this.roundComplete = false;
    const octaves: number[] = this.view.octaveFieldset.selectedOctaves();
    const pool: number[] = (octaves.length > 0 ? octaves : everyGameOctave()).flatMap(
      (octave: number): number[] =>
        Array.from({ length: 12 }, (_: undefined, index: number): number =>
          octaveFirstMidi(octave) + index,
        ),
    );
    this.targetNotes = [];
    for (let index = 0; index < this.notesPerRound; index += 1) {
      let note: number | undefined = pool[Math.floor(Math.random() * pool.length)];
      const previousNote: number | undefined = this.targetNotes[index - 1];
      if (note === undefined) {
        throw new Error("Unable to select a note for the lower/higher game.");
      }
      if (previousNote !== undefined && Math.random() >= SAME_NOTE_CHANCE) {
        while (note === previousNote) {
          note = pool[Math.floor(Math.random() * pool.length)];
          if (note === undefined) {
            throw new Error("Unable to select a note for the lower/higher game.");
          }
        }
      }
      this.targetNotes.push(note);
    }
    this.answeredComparisons = Array.from(
      { length: this.targetNotes.length - 1 },
      (): boolean => false,
    );
    this.correctComparisons = 0;
    this.view.status.textContent = "";
    this.view.details.replaceChildren();
    this.view.roundOutput.textContent = localize(
      `Round: ${this.roundNumber} / ${this.roundsAllowed}`,
    );
    this.view.scoreOutput.textContent = localize(
      `Score: ${this.stats.summary().points}`,
    );
    this.view.replayButton.disabled = false;
    this.view.replayButton.hidden = false;
    this.view.nextRoundButton.hidden = true;
    this.view.nextRoundButton.textContent = localize("Next round");
    this.answerRows = this.view.createAnswerRows(this.answeredComparisons.length);
    for (const [comparisonIndex, row] of this.answerRows.entries()) {
      for (const { answer, button } of row.answerButtons) {
        button.addEventListener("click", (): void =>
          this.submitAnswer(comparisonIndex, answer),
        );
      }
    }
    this.playTarget();
  }

  private playTarget(): void {
    const firstNote: number | undefined = this.targetNotes[0];
    if (firstNote === undefined) {
      return;
    }
    this.stopPlayback();
    this.view.status.textContent = localize("Listen to the notes…");
    this.playNoteAt(firstNote, this.playbackToken, 0);
  }

  /**
   * Plays one sequence note and schedules the next after a gap.
   * @param midiNote The MIDI note to play now.
   * @param token The lifecycle token for the current playback.
   * @param noteIndex The zero-based position of this note in the sequence.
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
          const nextNoteIndex: number = noteIndex + 1;
          if (nextNoteIndex < this.targetNotes.length) {
            this.playbackTimeout = window.setTimeout((): void => {
              const nextNote: number | undefined = this.targetNotes[nextNoteIndex];
              if (nextNote === undefined) {
                throw new Error("The lower/higher note sequence ended unexpectedly.");
              }
              this.playNoteAt(nextNote, token, nextNoteIndex);
            }, NOTE_GAP_MILLISECONDS);
          } else {
            this.view.status.textContent = localize(
              "Your turn. Compare each next note with the previous one.",
            );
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
   * Evaluates one adjacent-note comparison and finishes the round after all rows are answered.
   * @param comparisonIndex The zero-based row that was answered.
   * @param answer The comparison selected for that row.
   */
  private submitAnswer(
    comparisonIndex: number,
    answer: ComparisonAnswer,
  ): void {
    if (
      !this.gameActive ||
      this.roundComplete ||
      this.answeredComparisons[comparisonIndex]
    ) {
      return;
    }
    const previousNote: number | undefined = this.targetNotes[comparisonIndex];
    const nextNote: number | undefined = this.targetNotes[comparisonIndex + 1];
    const row: LowerHigherAnswerRowView | undefined = this.answerRows[comparisonIndex];
    if (
      previousNote === undefined ||
      nextNote === undefined ||
      row === undefined
    ) {
      throw new Error("The lower/higher comparison row is inconsistent with its notes.");
    }
    this.stopPlayback();
    this.answeredComparisons[comparisonIndex] = true;
    const correct: ComparisonAnswer = this.targetComparison(previousNote, nextNote);
    const isCorrect: boolean = answer === correct;
    for (const { answer: candidate, button } of row.answerButtons) {
      button.disabled = true;
      if (candidate === answer) {
        setGuessFeedback(button, isCorrect);
      } else if (candidate === correct) {
        setGuessFeedback(button, true);
      }
    }
    if (isCorrect) {
      this.correctComparisons += 1;
    }
    const answeredCount: number = this.answeredComparisons.filter(
      (answered: boolean): boolean => answered,
    ).length;
    if (answeredCount === this.answeredComparisons.length) {
      this.finishRound();
      return;
    }
    this.view.status.textContent = localize(
      `Comparisons answered: ${answeredCount} / ${this.answeredComparisons.length}`,
    );
  }

  private finishRound(): void {
    this.roundComplete = true;
    this.view.replayButton.hidden = true;
    const totalComparisons: number = this.answeredComparisons.length;
    const points: number = Number(
      (this.correctComparisons / totalComparisons).toFixed(2),
    );
    this.stats.recordRound({
      wrongGuesses: totalComparisons - this.correctComparisons,
      correctGuesses: this.correctComparisons,
      points,
    });
    this.view.scoreOutput.textContent = localize(
      `Score: ${formatScore(this.stats.summary().points)}`,
    );
    this.renderAnswerDetails();
    if (this.correctComparisons === totalComparisons) {
      for (const effect of this.winEffects) {
        effect.trigger(localize("Correct!"));
      }
    }
    this.view.status.textContent = localize(
      `Round complete. Correct ${this.correctComparisons} of ${totalComparisons}; score: ${formatScore(points)}.`,
    );
    if (this.roundLimit.complete) {
      this.view.nextRoundButton.textContent = localize("End game");
    }
    this.view.nextRoundButton.hidden = false;
  }

  private targetComparison(
    previousNote: number,
    nextNote: number,
  ): ComparisonAnswer {
    if (nextNote < previousNote) {
      return "lower";
    }
    if (nextNote > previousNote) {
      return "higher";
    }
    return "same";
  }

  private comparisonText(
    answer: ComparisonAnswer,
    previousIndex: number,
    nextIndex: number,
  ): string {
    const previous: number = previousIndex + 1;
    const next: number = nextIndex + 1;
    if (answer === "lower") {
      return localize(`Note ${next} is lower than note ${previous}.`);
    }
    if (answer === "higher") {
      return localize(`Note ${next} is higher than note ${previous}.`);
    }
    return localize(`Note ${next} is the same as note ${previous}.`);
  }

  private renderAnswerDetails(): void {
    const notes: HTMLParagraphElement = document.createElement("p");
    notes.textContent = localize(
      `The sequence was: ${this.targetNotes.map(midiNoteName).join(", ")}.`,
    );
    const comparisons: HTMLOListElement = document.createElement("ol");
    for (let index = 0; index < this.targetNotes.length - 1; index += 1) {
      const previousNote: number | undefined = this.targetNotes[index];
      const nextNote: number | undefined = this.targetNotes[index + 1];
      if (previousNote === undefined || nextNote === undefined) {
        throw new Error("The lower/higher note sequence ended unexpectedly.");
      }
      const item: HTMLLIElement = document.createElement("li");
      item.textContent = this.comparisonText(
        this.targetComparison(previousNote, nextNote),
        index,
        index + 1,
      );
      comparisons.append(item);
    }
    this.view.details.replaceChildren(notes, comparisons);
  }

  private endGame(): void {
    const summaryView: EndGameView = new EndGameView(this.stats.summary());
    this.resetGame();
    this.view.settingsPanel.hidden = true;
    this.view.gamePanel.hidden = true;
    this.endGameView = summaryView;
    this.view.element.append(this.endGameView.element);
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
