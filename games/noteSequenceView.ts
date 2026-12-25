import { ensureGuessFeedbackStyles } from "./guessFeedback";

export interface NoteSequenceView {
  readonly element: HTMLElement;
  readonly backButton: HTMLButtonElement;
  readonly startNewGameButton: HTMLButtonElement;
  readonly form: HTMLFormElement;
  readonly noteCountInput: HTMLInputElement;
  readonly failureLimitInput: HTMLInputElement;
  readonly hintLimitInput: HTMLInputElement;
  readonly randomizeLengthsInput: HTMLInputElement;
  readonly startButton: HTMLButtonElement;
  readonly gamePanel: HTMLElement;
  readonly replayButton: HTMLButtonElement;
  readonly hintButton: HTMLButtonElement;
  readonly playMySequenceButton: HTMLButtonElement;
  readonly finishButton: HTMLButtonElement;
  readonly resetButton: HTMLButtonElement;
  readonly nextRoundButton: HTMLButtonElement;
  readonly keyboardContainer: HTMLDivElement;
  readonly guessList: HTMLOListElement;
  readonly attemptsOutput: HTMLOutputElement;
  readonly hintsOutput: HTMLOutputElement;
  readonly status: HTMLOutputElement;
}

interface NoteSequenceNavigationView {
  readonly element: HTMLDivElement;
  readonly backButton: HTMLButtonElement;
  readonly startNewGameButton: HTMLButtonElement;
}

function createNoteSequenceNavigation(): NoteSequenceNavigationView {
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
  element.className = "note-sequence-navigation";
  element.append(backButton, startNewGameButton);
  return { element, backButton, startNewGameButton };
}

interface NumberControlView {
  readonly label: HTMLLabelElement;
  readonly input: HTMLInputElement;
}

function createNumberControl(
  id: string,
  labelText: string,
  minimum: number,
  maximum: number,
  value: number,
): NumberControlView {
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
  label.append(input);
  return { label, input };
}

interface NoteSequenceActionsView {
  readonly element: HTMLDivElement;
  readonly replayButton: HTMLButtonElement;
  readonly hintButton: HTMLButtonElement;
  readonly playMySequenceButton: HTMLButtonElement;
  readonly finishButton: HTMLButtonElement;
  readonly resetButton: HTMLButtonElement;
  readonly nextRoundButton: HTMLButtonElement;
}

function createNoteSequenceActions(): NoteSequenceActionsView {
  const createActionButton = (
    text: string,
    className: string,
  ): HTMLButtonElement => {
    const button: HTMLButtonElement = document.createElement("button");
    button.type = "button";
    button.className = className;
    button.textContent = text;
    button.disabled = true;
    return button;
  };
  const replayButton: HTMLButtonElement =
    createActionButton("Replay notes", "btn btn-outline-primary");
  replayButton.disabled = true;
  const hintButton: HTMLButtonElement =
    createActionButton("Hint", "btn btn-outline-primary");
  const playMySequenceButton: HTMLButtonElement =
    createActionButton("Play my sequence", "btn btn-outline-primary");
  const finishButton: HTMLButtonElement =
    createActionButton("Finish guess", "btn btn-success note-sequence-finish");
  const resetButton: HTMLButtonElement =
    createActionButton("Reset keys", "btn btn-outline-danger note-sequence-reset");
  const nextRoundButton: HTMLButtonElement =
    createActionButton("Next round", "btn btn-primary");
  nextRoundButton.disabled = false;
  nextRoundButton.hidden = true;
  const element: HTMLDivElement = document.createElement("div");
  element.className = "note-sequence-actions";
  element.append(replayButton, hintButton, playMySequenceButton, resetButton, finishButton, nextRoundButton);
  return {
    element,
    replayButton,
    hintButton,
    playMySequenceButton,
    finishButton,
    resetButton,
    nextRoundButton,
  };
}

/**
 * Builds the note sequence game view and all of its lifecycle controls.
 * @returns The note sequence view elements and control bindings.
 */
export function createNoteSequenceView(): NoteSequenceView {
  ensureGuessFeedbackStyles();
  const styles: HTMLStyleElement = document.createElement("style");
  styles.textContent = `
    .note-sequence-settings {
      background: #fff;
      border: 1px solid #e7e8f0;
      border-radius: 1.25rem;
      box-shadow: 0 18px 48px #29316a0c;
      padding: clamp(1.25rem, 3vw, 2.25rem);
    }
    .note-sequence-settings h1 {
      margin-top: 0.75rem;
    }
    .note-sequence-navigation {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
    }
    .note-sequence-controls {
      align-items: end;
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem;
      margin: 1.5rem 0 0.5rem;
    }
    .note-sequence-controls[hidden],
    .note-sequence-navigation button[hidden],
    .note-sequence-game-panel[hidden] {
      display: none;
    }
    .note-sequence-game-panel {
      margin-top: 1.5rem;
    }
    .note-sequence-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
      margin: 1rem 0;
    }
    .note-sequence-actions button,
    .note-sequence-controls button {
      cursor: pointer;
      padding: 0.35rem 0.75rem;
    }
    .note-sequence-actions button[hidden] {
      display: none;
    }
    .note-sequence-reset {
      background: #fce8e6;
      border: 1px solid #f1b8b3;
    }
    .note-sequence-reset:hover:not(:disabled) {
      background: #f4c7c3;
      border-color: #e6a09a;
    }
    .note-sequence-finish {
      background: #e6f4ea;
      border: 1px solid #a8dab5;
    }
    .note-sequence-actions button.note-sequence-finish {
      color: #2f6d43;
    }
    .note-sequence-finish:hover:not(:disabled) {
      background: #cde8d4;
      border-color: #81c995;
    }
    .note-sequence-randomize {
      align-items: center;
      align-self: center;
      display: flex;
      gap: 0.4rem;
    }
    .note-sequence-randomize input {
      margin: 0;
    }
    .note-sequence-guess {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
      list-style: none;
      margin: 0.5rem 0;
      padding: 0;
    }
    .note-sequence-guess button {
      cursor: pointer;
      padding: 0.3rem 0.6rem;
    }
    .note-sequence-guess button:disabled {
      cursor: default;
    }
    .note-sequence-status {
      font-weight: 600;
      margin-top: 1rem;
    }
  `;
  document.head.append(styles);

  const element: HTMLElement = document.createElement("section");
  element.className = "note-sequence-view";
  element.hidden = true;

  const settingsPanel: HTMLElement = document.createElement("section");
  settingsPanel.className = "note-sequence-settings";

  const navigation: NoteSequenceNavigationView = createNoteSequenceNavigation();

  const heading: HTMLHeadingElement = document.createElement("h1");
  heading.textContent = "Note sequence";
  const instructions: HTMLParagraphElement = document.createElement("p");
  instructions.textContent =
    "Listen to the sequence, then play the notes in order. Select a numbered note below the keyboard to remove it.";

  const form: HTMLFormElement = document.createElement("form");
  form.id = "note-sequence-controls";
  form.className = "note-sequence-controls";
  const noteCount: NumberControlView =
    createNumberControl("sequence-note-count", "Number of notes (1–20)", 1, 20, 3);
  const failureLimit: NumberControlView =
    createNumberControl("sequence-failure-limit", "Allowed failed guesses (1–10)", 1, 10, 3);
  const hintLimit: NumberControlView =
    createNumberControl("sequence-hint-limit", "Allowed hints per round (0–10)", 0, 10, 3);

  const randomizeLabel: HTMLLabelElement = document.createElement("label");
  randomizeLabel.className = "note-sequence-randomize";
  const randomizeLengthsInput: HTMLInputElement = document.createElement("input");
  randomizeLengthsInput.type = "checkbox";
  randomizeLengthsInput.className = "form-check-input";
  randomizeLabel.append(randomizeLengthsInput, document.createTextNode("Random note lengths"));

  const startButton: HTMLButtonElement = document.createElement("button");
  startButton.type = "submit";
  startButton.className = "btn btn-primary";
  startButton.textContent = "Start new game";
  form.append(noteCount.label, failureLimit.label, hintLimit.label, randomizeLabel, startButton);

  const actions: NoteSequenceActionsView = createNoteSequenceActions();

  const gamePanel: HTMLElement = document.createElement("section");
  gamePanel.className = "note-sequence-game-panel";
  gamePanel.hidden = true;
  const keyboardContainer: HTMLDivElement = document.createElement("div");
  const attemptsOutput: HTMLOutputElement = document.createElement("output");
  attemptsOutput.textContent = "Failed guesses: 0 / 3";
  attemptsOutput.setAttribute("aria-live", "polite");
  const hintsOutput: HTMLOutputElement = document.createElement("output");
  hintsOutput.textContent = "Hints used: 0 / 3";
  hintsOutput.setAttribute("aria-live", "polite");
  const guessHeading: HTMLHeadingElement = document.createElement("h2");
  guessHeading.textContent = "Your sequence";
  const guessList: HTMLOListElement = document.createElement("ol");
  guessList.className = "note-sequence-guess guess-feedback-list";
  const status: HTMLOutputElement = document.createElement("output");
  status.className = "note-sequence-status";
  status.setAttribute("aria-live", "polite");

  settingsPanel.append(
    navigation.element,
    heading,
    instructions,
    form,
  );
  gamePanel.append(
    actions.element,
    keyboardContainer,
    attemptsOutput,
    hintsOutput,
    guessHeading,
    guessList,
    status,
  );
  element.append(settingsPanel, gamePanel);

  return {
    element,
    backButton: navigation.backButton,
    startNewGameButton: navigation.startNewGameButton,
    form,
    noteCountInput: noteCount.input,
    failureLimitInput: failureLimit.input,
    hintLimitInput: hintLimit.input,
    randomizeLengthsInput,
    startButton,
    gamePanel,
    replayButton: actions.replayButton,
    hintButton: actions.hintButton,
    playMySequenceButton: actions.playMySequenceButton,
    finishButton: actions.finishButton,
    resetButton: actions.resetButton,
    nextRoundButton: actions.nextRoundButton,
    keyboardContainer,
    guessList,
    attemptsOutput,
    hintsOutput,
    status,
  };
}
