import { ensureGuessFeedbackStyles } from "../guessFeedback";
import {
  createLiveStatus,
  createNumberControl,
  createOctaveFieldset,
  createPrimarySubmitButton,
  type NumberControlView,
  type OctaveFieldsetView,
} from "../octaveRange";
import { createRoundLimitControl } from "../roundLimit";
import { localize } from "../../localization";

export type ComparisonAnswer = "lower" | "same" | "higher";

export interface LowerHigherAnswerRowView {
  readonly answerButtons: readonly {
    readonly answer: ComparisonAnswer;
    readonly button: HTMLButtonElement;
  }[];
}

export interface LowerHigherView {
  readonly element: HTMLElement;
  readonly settingsPanel: HTMLElement;
  readonly backButton: HTMLButtonElement;
  readonly startNewGameButton: HTMLButtonElement;
  readonly form: HTMLFormElement;
  readonly octaveFieldset: OctaveFieldsetView;
  readonly noteCountInput: HTMLInputElement;
  readonly roundLimitInput: HTMLInputElement;
  readonly settingsStatus: HTMLOutputElement;
  readonly startButton: HTMLButtonElement;
  readonly gamePanel: HTMLElement;
  readonly replayButton: HTMLButtonElement;
  readonly nextRoundButton: HTMLButtonElement;
  readonly answerRowsContainer: HTMLDivElement;
  readonly createAnswerRows: (comparisonCount: number) => LowerHigherAnswerRowView[];
  readonly roundOutput: HTMLOutputElement;
  readonly scoreOutput: HTMLOutputElement;
  readonly status: HTMLOutputElement;
  readonly details: HTMLDivElement;
}

interface LowerHigherNavigationView {
  readonly element: HTMLDivElement;
  readonly backButton: HTMLButtonElement;
  readonly startNewGameButton: HTMLButtonElement;
}

function createLowerHigherNavigation(): LowerHigherNavigationView {
  const backButton: HTMLButtonElement = document.createElement("button");
  backButton.type = "button";
  backButton.className = "btn btn-outline-secondary";
  backButton.textContent = "Back to keyboard";

  const startNewGameButton: HTMLButtonElement = document.createElement("button");
  startNewGameButton.type = "button";
  startNewGameButton.className = "btn btn-outline-secondary";
  startNewGameButton.textContent = "Start a new game";
  startNewGameButton.hidden = true;

  const element: HTMLDivElement = document.createElement("div");
  element.className = "lower-higher-navigation";
  element.append(backButton, startNewGameButton);
  return { element, backButton, startNewGameButton };
}

interface LowerHigherActionsView {
  readonly element: HTMLDivElement;
  readonly replayButton: HTMLButtonElement;
  readonly nextRoundButton: HTMLButtonElement;
}

function createLowerHigherActions(): LowerHigherActionsView {
  const replayButton: HTMLButtonElement = document.createElement("button");
  replayButton.type = "button";
  replayButton.className = "btn btn-outline-primary";
  replayButton.textContent = "Replay notes";
  replayButton.disabled = true;
  const nextRoundButton: HTMLButtonElement = document.createElement("button");
  nextRoundButton.type = "button";
  nextRoundButton.className = "btn btn-primary";
  nextRoundButton.textContent = "Next round";
  nextRoundButton.hidden = true;
  const element: HTMLDivElement = document.createElement("div");
  element.className = "lower-higher-actions";
  element.append(replayButton, nextRoundButton);

  return { element, replayButton, nextRoundButton };
}

function createLowerHigherAnswerRows(
  container: HTMLDivElement,
  comparisonCount: number,
): LowerHigherAnswerRowView[] {
  container.replaceChildren();
  const answerRows: LowerHigherAnswerRowView[] = [];
  const answerOptions: readonly (readonly [ComparisonAnswer, string])[] = [
    ["lower", "Lower"],
    ["same", "Same"],
    ["higher", "Higher"],
  ];
  for (let index = 0; index < comparisonCount; index += 1) {
    const fieldset: HTMLFieldSetElement = document.createElement("fieldset");
    fieldset.className = "lower-higher-answers guess-feedback-list";
    const legend: HTMLLegendElement = document.createElement("legend");
    legend.textContent = localize(
      `Compare note ${index + 2} to note ${index + 1}`,
    );
    fieldset.append(legend);
    const answerButtons: {
      answer: ComparisonAnswer;
      button: HTMLButtonElement;
    }[] = [];
    for (const [answer, labelText] of answerOptions) {
      const button: HTMLButtonElement = document.createElement("button");
      button.type = "button";
      button.className = "btn btn-outline-primary";
      button.textContent = labelText;
      fieldset.append(button);
      answerButtons.push({ answer, button });
    }
    container.append(fieldset);
    answerRows.push({ answerButtons });
  }
  return answerRows;
}

/**
 * Builds the lower/higher game view with octave settings and answer buttons.
 * @returns The lower/higher view elements and control bindings.
 */
export function createLowerHigherView(): LowerHigherView {
  ensureGuessFeedbackStyles();
  const styles: HTMLStyleElement = document.createElement("style");
  styles.textContent = `
    .lower-higher-settings {
      background: #fff;
      border: 1px solid #e7e8f0;
      border-radius: 1.25rem;
      box-shadow: 0 18px 48px #29316a0c;
      padding: clamp(1.25rem, 3vw, 2.25rem);
    }
    .lower-higher-settings h1 {
      margin-top: 0.75rem;
    }
    .lower-higher-navigation {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
    }
    .lower-higher-navigation button[hidden],
    .lower-higher-controls[hidden],
    .lower-higher-panel[hidden],
    .lower-higher-actions button[hidden] {
      display: none;
    }
    .lower-higher-controls {
      align-items: start;
      display: grid;
      gap: 1rem;
      margin: 1.5rem 0 0.5rem;
      max-width: 34rem;
    }
    .lower-higher-controls fieldset,
    .lower-higher-controls .octave-range-options {
      background: #f8f9fc;
      border: 1px solid #e5e6ee;
      border-radius: 0.75rem;
      margin: 0;
      min-width: 13rem;
      padding: 1rem;
      width: 100%;
    }
    .lower-higher-controls .octave-range-options legend {
      font-weight: 600;
      margin-bottom: 0.75rem;
      padding: 0 0.25rem;
    }
    .lower-higher-controls .octave-range-options label {
      align-items: center;
      display: inline-flex;
      gap: 0.4rem;
      margin: 0.25rem 0.75rem 0.25rem 0;
    }
    .lower-higher-controls > label {
      background: #f8f9fc;
      border: 1px solid #e5e6ee;
      border-radius: 0.75rem;
      display: grid;
      font-weight: 600;
      gap: 0.5rem;
      padding: 0.85rem 1rem;
      width: 100%;
    }
    .lower-higher-controls > label input {
      max-width: 12rem;
    }
    .lower-higher-controls > button {
      justify-self: start;
    }
    .lower-higher-controls > output {
      width: 100%;
    }
    .lower-higher-panel {
      margin-top: 1.5rem;
    }
    .lower-higher-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
      margin: 1rem 0;
    }
    .lower-higher-actions button,
    .lower-higher-controls button {
      cursor: pointer;
      padding: 0.35rem 0.75rem;
    }
    .lower-higher-answer-rows {
      display: grid;
      gap: 0.75rem;
      margin: 1rem 0;
    }
    .lower-higher-answers {
      background: #f8f9fc;
      border: 1px solid #e5e6ee;
      border-radius: 0.75rem;
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
      margin: 0;
      min-width: 0;
      padding: 0.75rem 1rem;
    }
    .lower-higher-answers button {
      cursor: pointer;
      min-width: 8rem;
      padding: 0.5rem 1rem;
    }
    .lower-higher-answers button.guess-feedback--correct {
      background-color: #198754;
      border-color: #146c43;
      color: #fff;
      opacity: 1;
    }
    .lower-higher-answers button.guess-feedback--incorrect {
      background-color: #dc3545;
      border-color: #b02a37;
      color: #fff;
      opacity: 1;
    }
    .lower-higher-answers legend {
      font-weight: 600;
      float: none;
      padding: 0 0.25rem;
      width: auto;
    }
    .lower-higher-status {
      font-weight: 600;
      margin-top: 1rem;
    }
    .lower-higher-round,
    .lower-higher-score {
      display: block;
      margin-top: 0.5rem;
    }
    .lower-higher-details {
      margin-top: 0.75rem;
    }
  `;
  document.head.append(styles);

  const element: HTMLElement = document.createElement("section");
  element.className = "lower-higher-view";
  element.hidden = true;

  const settingsPanel: HTMLElement = document.createElement("section");
  settingsPanel.className = "lower-higher-settings";

  const navigation: LowerHigherNavigationView = createLowerHigherNavigation();

  const heading: HTMLHeadingElement = document.createElement("h1");
  heading.textContent = "Lower or higher";
  const instructions: HTMLParagraphElement = document.createElement("p");
  instructions.textContent =
    "Listen to the sequence. For each row, decide whether the next note is lower than, the same as, or higher than the previous note. Row 1 compares note 2 to note 1.";

  const form: HTMLFormElement = document.createElement("form");
  form.id = "lower-higher-controls";
  form.className = "lower-higher-controls";
  const octaveFieldset: OctaveFieldsetView = createOctaveFieldset(
    "lower-higher",
    "Octaves for the notes",
  );

  const noteCount: NumberControlView = createNumberControl(
    "lower-higher-note-count",
    "Number of notes (2–20)",
    2,
    20,
    2,
  );
  const roundLimit: NumberControlView =
    createRoundLimitControl("lower-higher-round-limit", 5);

  const startButton: HTMLButtonElement = createPrimarySubmitButton("Start new game");
  const settingsStatus: HTMLOutputElement = createLiveStatus("lower-higher-status");
  form.append(
    octaveFieldset.fieldset,
    noteCount.label,
    roundLimit.label,
    startButton,
    settingsStatus,
  );

  const gamePanel: HTMLElement = document.createElement("section");
  gamePanel.className = "lower-higher-panel";
  gamePanel.hidden = true;

  const actions: LowerHigherActionsView = createLowerHigherActions();

  const answersHeading: HTMLHeadingElement = document.createElement("h2");
  answersHeading.textContent = "Compare each note to the previous one";
  const answerRowsContainer: HTMLDivElement = document.createElement("div");
  answerRowsContainer.className = "lower-higher-answer-rows";

  const roundOutput: HTMLOutputElement = document.createElement("output");
  roundOutput.className = "lower-higher-round";
  roundOutput.textContent = "Round: 0 / 0";
  roundOutput.setAttribute("aria-live", "polite");
  const scoreOutput: HTMLOutputElement = document.createElement("output");
  scoreOutput.className = "lower-higher-score";
  scoreOutput.textContent = "Score: 0";
  scoreOutput.setAttribute("aria-live", "polite");
  const status: HTMLOutputElement = createLiveStatus("lower-higher-status");
  const details: HTMLDivElement = document.createElement("div");
  details.className = "lower-higher-details";
  details.setAttribute("aria-live", "polite");

  settingsPanel.append(navigation.element, heading, instructions, form);
  gamePanel.append(
    actions.element,
    answersHeading,
    answerRowsContainer,
    roundOutput,
    scoreOutput,
    status,
    details,
  );
  element.append(settingsPanel, gamePanel);

  return {
    element,
    settingsPanel,
    backButton: navigation.backButton,
    startNewGameButton: navigation.startNewGameButton,
    form,
    octaveFieldset,
    noteCountInput: noteCount.input,
    roundLimitInput: roundLimit.input,
    settingsStatus,
    startButton,
    gamePanel,
    replayButton: actions.replayButton,
    nextRoundButton: actions.nextRoundButton,
    answerRowsContainer,
    createAnswerRows: (comparisonCount: number): LowerHigherAnswerRowView[] =>
      createLowerHigherAnswerRows(answerRowsContainer, comparisonCount),
    roundOutput,
    scoreOutput,
    status,
    details,
  };
}
