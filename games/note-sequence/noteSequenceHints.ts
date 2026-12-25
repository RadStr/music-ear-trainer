import { consumeHint, resetHints, type HintState } from "../hints";
import type { NoteSequenceView } from "./noteSequenceView";

export interface NoteSequenceHints extends HintState {}

export function resetNoteSequenceHints(
  hints: NoteSequenceHints,
  hintsAllowed: number,
): void {
  resetHints(hints, hintsAllowed);
}

export function useNoteSequenceHint(hints: NoteSequenceHints): boolean {
  return consumeHint(hints);
}

export function updateNoteSequenceHintsView(
  hints: NoteSequenceHints,
  view: NoteSequenceView,
): void {
  view.hintsOutput.textContent =
    `Hints used: ${hints.hintsUsed} / ${hints.hintsAllowed}`;
  view.hintButton.disabled =
    !hints.hintsAllowed || hints.hintsUsed >= hints.hintsAllowed;
}
