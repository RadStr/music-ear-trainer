export interface HintState {
  hintsAllowed: number;
  hintsUsed: number;
}

export function resetHints(state: HintState, hintsAllowed: number): void {
  state.hintsAllowed = hintsAllowed;
  state.hintsUsed = 0;
}

export function consumeHint(state: HintState): boolean {
  if (state.hintsUsed >= state.hintsAllowed) {
    return false;
  }
  state.hintsUsed += 1;
  return true;
}
