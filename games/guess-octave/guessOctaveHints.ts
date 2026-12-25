import { consumeHint, resetHints, type HintState } from "../hints";
import type { GuessOctaveView } from "./guessOctaveView";

export interface GuessOctaveHints extends HintState {}

export function resetGuessOctaveHints(
  hints: GuessOctaveHints,
  hintsAllowed: number,
): void {
  resetHints(hints, hintsAllowed);
}

export function useGuessOctaveHint(hints: GuessOctaveHints): boolean {
  return consumeHint(hints);
}

export function updateGuessOctaveHintsView(
  hints: GuessOctaveHints,
  view: GuessOctaveView,
): void {
  view.hintsOutput.textContent =
    `Hints used: ${hints.hintsUsed} / ${hints.hintsAllowed}`;
  view.hintButton.disabled =
    !hints.hintsAllowed || hints.hintsUsed >= hints.hintsAllowed;
}
