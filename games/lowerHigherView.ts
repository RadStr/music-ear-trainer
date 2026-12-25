import { ensureGuessFeedbackStyles } from "./guessFeedback";
import { createOctaveFieldset, type OctaveFieldsetView } from "./octaveRange";

export type ComparisonAnswer = "lower" | "same" | "higher";

export interface LowerHigherView {
  readonly element: HTMLElement;
  readonly backButton: HTMLButtonElement;
  readonly startNewGameButton: HTMLButtonElement;
  readonly form: HTMLFormElement;
  readonly octaveFieldset: OctaveFieldsetView;
  readonly failureLimitInput: HTMLInputElement;
  readonly settingsStatus: HTMLOutputElement;
  readonly startButton: HTMLButtonElement;
  readonly gamePanel: HTMLElement;
  readonly replayButton: HTMLButtonElement;
  readonly nextRoundButton: HTMLButtonElement;
  readonly answerButtons: readonly {
    readonly answer: ComparisonAnswer;
    readonly button: HTMLButtonElement;
  }[];
  readonly attemptsOutput: HTMLOutputElement;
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
  readonly answersList: HTMLDivElement;
  readonly answerButtons: readonly { answer: ComparisonAnswer; button: HTMLButtonElement }[];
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

  const answersList: HTMLDivElement = document.createElement("div");
  answersList.className = "lower-higher-answers guess-feedback-list";
  const answerOptions: readonly (readonly [ComparisonAnswer, string])[] = [
    ["lower", "Lower"],
    ["same", "Same"],
    ["higher", "Higher"],
  ];
  const answerButtons: { answer: ComparisonAnswer; button: HTMLButtonElement }[] = [];
  for (const [answer, labelText] of answerOptions) {
    const button: HTMLButtonElement = document.createElement("button");
    button.type = "button";
    button.className = "btn btn-outline-primary";
    button.textContent = labelText;
    button.disabled = true;
    answersList.append(button);
    answerButtons.push({ answer, button });
  }
  return { element, replayButton, nextRoundButton, answersList, answerButtons };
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
      align-items: end;
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem;
      margin: 1.5rem 0 0.5rem;
    }
    .lower-higher-controls fieldset,
    .octave-range-options {
      border: 1px solid #e5e6ee;
      border-radius: 0.75rem;
      flex: 1 1 100%;
      margin: 0;
      min-width: 13rem;
      padding: 0.75rem 1rem;
    }
    .octave-range-options label {
      align-items: center;
      display: inline-flex;
      gap: 0.35rem;
      margin-right: 0.75rem;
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
    .lower-higher-answers {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
      margin: 1rem 0;
    }
    .lower-higher-answers button {
      cursor: pointer;
      min-width: 8rem;
      padding: 0.5rem 1rem;
    }
    .lower-higher-status {
      font-weight: 600;
      margin-top: 1rem;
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
    "Listen to two notes and decide whether the first note is lower, the same as, or higher than the second.";

  const form: HTMLFormElement = document.createElement("form");
  form.id = "lower-higher-controls";
  form.className = "lower-higher-controls";
  const octaveFieldset: OctaveFieldsetView = createOctaveFieldset(
    "lower-higher",
    "Octaves for the notes",
  );

  const failureLimitLabel: HTMLLabelElement = document.createElement("label");
  failureLimitLabel.htmlFor = "lower-higher-failure-limit";
  failureLimitLabel.textContent = "Allowed failed guesses (1–10)";
  const failureLimitInput: HTMLInputElement = document.createElement("input");
  failureLimitInput.id = "lower-higher-failure-limit";
  failureLimitInput.type = "number";
  failureLimitInput.className = "form-control";
  failureLimitInput.min = "1";
  failureLimitInput.max = "10";
  failureLimitInput.step = "1";
  failureLimitInput.value = "3";
  failureLimitInput.required = true;
  failureLimitLabel.append(failureLimitInput);

  const startButton: HTMLButtonElement = document.createElement("button");
  startButton.type = "submit";
  startButton.className = "btn btn-primary";
  startButton.textContent = "Start new game";
  const settingsStatus: HTMLOutputElement = document.createElement("output");
  settingsStatus.className = "lower-higher-status";
  settingsStatus.setAttribute("aria-live", "polite");
  form.append(octaveFieldset.fieldset, failureLimitLabel, startButton, settingsStatus);

  const gamePanel: HTMLElement = document.createElement("section");
  gamePanel.className = "lower-higher-panel";
  gamePanel.hidden = true;

  const actions: LowerHigherActionsView = createLowerHigherActions();

  const answersHeading: HTMLHeadingElement = document.createElement("h2");
  answersHeading.textContent = "Is the first note lower, the same, or higher?";

  const attemptsOutput: HTMLOutputElement = document.createElement("output");
  attemptsOutput.textContent = "Failed guesses: 0 / 3";
  attemptsOutput.setAttribute("aria-live", "polite");
  const status: HTMLOutputElement = document.createElement("output");
  status.className = "lower-higher-status";
  status.setAttribute("aria-live", "polite");
  const details: HTMLDivElement = document.createElement("div");
  details.className = "lower-higher-details";
  details.setAttribute("aria-live", "polite");

  settingsPanel.append(navigation.element, heading, instructions, form);
  gamePanel.append(
    actions.element,
    answersHeading,
    actions.answersList,
    attemptsOutput,
    status,
    details,
  );
  element.append(settingsPanel, gamePanel);

  return {
    element,
    backButton: navigation.backButton,
    startNewGameButton: navigation.startNewGameButton,
    form,
    octaveFieldset,
    failureLimitInput,
    settingsStatus,
    startButton,
    gamePanel,
    replayButton: actions.replayButton,
    nextRoundButton: actions.nextRoundButton,
    answerButtons: actions.answerButtons,
    attemptsOutput,
    status,
    details,
  };
}
