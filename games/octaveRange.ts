import { createNumberInputControl } from "../views/number-input";

export const LOWEST_GAME_OCTAVE: number = 2;
export const HIGHEST_GAME_OCTAVE: number = 6;

/** Returns the musical octave number of a MIDI note (C4 and MIDI 60 are octave 4). */
export function midiOctave(midiNote: number): number {
  return Math.floor(midiNote / 12) - 1;
}

/** Returns the first MIDI note (the C) of the given musical octave. */
export function octaveFirstMidi(octave: number): number {
  return (octave + 1) * 12;
}

/** Returns the MIDI note for a pitch class in the given octave. */
export function octavePitchMidi(octave: number, pitchClass: number): number {
  return octaveFirstMidi(octave) + pitchClass;
}

export interface OctaveFieldsetView {
  readonly fieldset: HTMLFieldSetElement;
  readonly octaveInputs: readonly HTMLInputElement[];
  readonly selectedOctaves: () => number[];
  readonly setAllOctaves: (all: boolean) => void;
}

export interface NumberControlView {
  readonly element: HTMLDivElement;
  readonly input: HTMLInputElement;
}

/** Creates a primary form submit button with the supplied text. */
export function createPrimarySubmitButton(text: string): HTMLButtonElement {
  const button: HTMLButtonElement = document.createElement("button");
  button.type = "submit";
  button.className = "btn btn-primary";
  button.textContent = text;
  return button;
}

/** Creates an aria-live status output with the supplied CSS class. */
export function createLiveStatus(className: string): HTMLOutputElement {
  const status: HTMLOutputElement = document.createElement("output");
  status.className = className;
  status.setAttribute("aria-live", "polite");
  return status;
}

/**
 * Creates one labeled numeric setting control.
 * @param id The control id and label target.
 * @param labelText The visible setting label.
 * @param minimum The inclusive minimum value.
 * @param maximum The inclusive maximum value.
 * @param value The initial value.
 * @returns The labeled container and numeric input.
 */
export function createNumberControl(
  id: string,
  labelText: string,
  minimum: number,
  maximum: number,
  value: number,
): NumberControlView {
  const element: HTMLDivElement = document.createElement("div");
  element.className = "number-control";
  const label: HTMLLabelElement = document.createElement("label");
  label.htmlFor = id;
  label.textContent = labelText;
  const input: HTMLInputElement = document.createElement("input");
  input.id = id;
  input.type = "number";
  input.className = "form-control";
  input.min = String(minimum);
  input.max = String(maximum);
  input.step = "1";
  input.value = String(value);
  input.required = true;
  element.append(label, createNumberInputControl(input, labelText));
  return { element, input };
}

/**
 * Creates the shared octave-selection fieldset with an "All octaves" switch.
 * @param idPrefix Unique id prefix for the game using the fieldset.
 * @param legendText The visible legend for the octave checkboxes.
 * @returns The fieldset, its per-octave checkboxes, and selection helpers.
 */
export function createOctaveFieldset(
  idPrefix: string,
  legendText: string,
  defaultSelectedOctaves: readonly number[] = everyGameOctave(),
): OctaveFieldsetView {
  const fieldset: HTMLFieldSetElement = document.createElement("fieldset");
  fieldset.className = "octave-range-options";
  const legend: HTMLLegendElement = document.createElement("legend");
  legend.textContent = legendText;
  fieldset.append(legend);

  const allLabel: HTMLLabelElement = document.createElement("label");
  const allInput: HTMLInputElement = document.createElement("input");
  allInput.type = "checkbox";
  allInput.id = `${idPrefix}-all-octaves`;
  allInput.className = "form-check-input";
  allLabel.append(allInput, document.createTextNode("All octaves"));

  const defaultSelection: ReadonlySet<number> =
    new Set<number>(defaultSelectedOctaves);
  const octaveInputs: HTMLInputElement[] = [];
  for (let octave = LOWEST_GAME_OCTAVE; octave <= HIGHEST_GAME_OCTAVE; octave += 1) {
    const label: HTMLLabelElement = document.createElement("label");
    const input: HTMLInputElement = document.createElement("input");
    input.type = "checkbox";
    input.id = `${idPrefix}-octave-${octave}`;
    input.className = "form-check-input octave-option";
    input.value = String(octave);
    input.checked = defaultSelection.has(octave);
    label.append(input, document.createTextNode(`Octave ${octave}`));
    octaveInputs.push(input);
    fieldset.append(label);
  }
  let selectionBeforeAll: readonly boolean[] | undefined;
  const setAllOctaves = (all: boolean): void => {
    if (all && selectionBeforeAll === undefined) {
      selectionBeforeAll = octaveInputs.map(
        (input: HTMLInputElement): boolean => input.checked,
      );
    }
    allInput.checked = all;
    for (const input of octaveInputs) {
      input.disabled = all;
    }
    if (!all && selectionBeforeAll !== undefined) {
      octaveInputs.forEach((input: HTMLInputElement, index: number): void => {
        input.checked = selectionBeforeAll?.[index] ?? input.checked;
      });
      selectionBeforeAll = undefined;
    }
  };
  fieldset.append(allLabel);
  allInput.addEventListener("change", (): void => {
    setAllOctaves(allInput.checked);
  });
  const selectedOctaves = (): number[] =>
    allInput.checked
      ? everyGameOctave()
      : octaveInputs
          .filter((input: HTMLInputElement): boolean => input.checked)
          .map((input: HTMLInputElement): number => Number(input.value))
          .filter((octave: number): boolean => Number.isInteger(octave));

  return { fieldset, octaveInputs, selectedOctaves, setAllOctaves };
}

/** Collects every selectable octave regardless of the current checkbox state. */
export function everyGameOctave(): number[] {
  const octaves: number[] = [];
  for (let octave = LOWEST_GAME_OCTAVE; octave <= HIGHEST_GAME_OCTAVE; octave += 1) {
    octaves.push(octave);
  }
  return octaves;
}
