import { localize } from "../localization";

/**
 * Wraps a numeric input with styled increment/decrement buttons.
 * @param input The native numeric input to control.
 * @param labelText The input label used for accessible button names.
 * @returns A control containing the input and step buttons.
 */
export function createNumberInputControl(
  input: HTMLInputElement,
  labelText: string,
): HTMLDivElement {
  const control: HTMLDivElement = document.createElement("div");
  control.className = "number-input-control";

  const decreaseButton: HTMLButtonElement = createStepButton(
    "−",
    localize(`Decrease ${labelText}`),
  );
  const increaseButton: HTMLButtonElement = createStepButton(
    "+",
    localize(`Increase ${labelText}`),
  );
  decreaseButton.addEventListener("click", (): void => stepInput(input, -1));
  increaseButton.addEventListener("click", (): void => stepInput(input, 1));

  control.append(input, decreaseButton, increaseButton);
  return control;
}

function createStepButton(symbol: string, accessibleName: string): HTMLButtonElement {
  const button: HTMLButtonElement = document.createElement("button");
  button.type = "button";
  button.className = "number-input-stepper-button";
  button.textContent = symbol;
  button.setAttribute("aria-label", accessibleName);
  return button;
}

function stepInput(input: HTMLInputElement, direction: -1 | 1): void {
  const previousValue: string = input.value;
  if (direction < 0) {
    input.stepDown();
  } else {
    input.stepUp();
  }
  if (input.value === previousValue) {
    return;
  }
  input.dispatchEvent(new Event("input", { bubbles: true }));
  input.dispatchEvent(new Event("change", { bubbles: true }));
  input.focus();
}
