import { consumeHint, resetHints, type HintState } from "../hints";
import type { PitchIdentificationView } from "./pitchIdentificationView";

export interface PitchIdentificationHints extends HintState {}

export function resetPitchIdentificationHints(
  hints: PitchIdentificationHints,
  hintsAllowed: number,
): void {
  resetHints(hints, hintsAllowed);
}

export function usePitchIdentificationHint(
  hints: PitchIdentificationHints,
): boolean {
  return consumeHint(hints);
}

export function updatePitchIdentificationHintsView(
  hints: PitchIdentificationHints,
  view: PitchIdentificationView,
): void {
  view.hintsOutput.textContent =
    `Hints used: ${hints.hintsUsed} / ${hints.hintsAllowed}`;
  view.hintButton.disabled =
    !hints.hintsAllowed || hints.hintsUsed >= hints.hintsAllowed;
}
