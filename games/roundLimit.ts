import { createNumberControl, type NumberControlView } from "./octaveRange";
import { localize } from "../localization";

export function createRoundLimitControl(
  id: string,
  defaultValue: number = 10,
): NumberControlView {
  return createNumberControl(
    id,
    "Rounds per game (1–50)",
    1,
    50,
    defaultValue,
  );
}

export class RoundLimit {
  private allowed: number = 10;
  private started: number = 0;

  reset(input: HTMLInputElement): boolean {
    const value: number = input.valueAsNumber;
    if (!Number.isInteger(value) || value < 1 || value > 50) {
      input.setCustomValidity(localize("Enter a whole number from 1 to 50."));
      input.reportValidity();
      return false;
    }
    input.setCustomValidity("");
    this.allowed = value;
    this.started = 0;
    return true;
  }

  startRound(): boolean {
    if (this.started >= this.allowed) {
      return false;
    }
    this.started += 1;
    return true;
  }

  get complete(): boolean {
    return this.started >= this.allowed;
  }
}
