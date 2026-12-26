export interface HintState {
  hintsAllowed: number;
  hintsUsed: number;
}

export interface Hints extends HintState {
  reset(hintsAllowed: number): void;
  use(): boolean;
  updateView(): void;
}

export class DefaultHints implements Hints {
  constructor(
    private readonly state: HintState,
    private readonly updateViewCallback: () => void,
  ) {}

  get hintsAllowed(): number {
    return this.state.hintsAllowed;
  }

  set hintsAllowed(value: number) {
    this.state.hintsAllowed = value;
  }

  get hintsUsed(): number {
    return this.state.hintsUsed;
  }

  set hintsUsed(value: number) {
    this.state.hintsUsed = value;
  }

  reset(hintsAllowed: number): void {
    resetHints(this.state, hintsAllowed);
  }

  use(): boolean {
    return consumeHint(this.state);
  }

  updateView(): void {
    this.updateViewCallback();
  }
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
