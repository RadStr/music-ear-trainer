import { ensureGuessFeedbackStyles } from "../guessFeedback";
import {
  createLiveStatus,
  createNumberControl,
  createOctaveFieldset,
  createPrimarySubmitButton,
  type NumberControlView,
  type OctaveFieldsetView,
} from "../octaveRange";

export interface GuessOctaveView {
  readonly element: HTMLElement;
  readonly settingsPanel: HTMLElement;
  readonly backButton: HTMLButtonElement;
  readonly startNewGameButton: HTMLButtonElement;
  readonly form: HTMLFormElement;
  readonly octaveFieldset: OctaveFieldsetView;
  readonly hintLimitInput: HTMLInputElement;
  readonly guessLimitInput: HTMLInputElement;
  readonly roundLimitInput: HTMLInputElement;
  readonly settingsStatus: HTMLOutputElement;
  readonly startButton: HTMLButtonElement;
  readonly gamePanel: HTMLElement;
  readonly replayButton: HTMLButtonElement;
  readonly hintButton: HTMLButtonElement;
  readonly nextRoundButton: HTMLButtonElement;
  readonly keyboardContainer: HTMLDivElement;
  readonly guessList: HTMLOListElement;
  readonly attemptsOutput: HTMLOutputElement;
  readonly hintsOutput: HTMLOutputElement;
  readonly statsOutput: HTMLOutputElement;
  readonly roundOutput: HTMLOutputElement;
  readonly scoreOutput: HTMLOutputElement;
  readonly status: HTMLOutputElement;
  readonly details: HTMLDivElement;
}

interface GuessOctaveNavigationView {
  readonly element: HTMLDivElement;
  readonly backButton: HTMLButtonElement;
  readonly startNewGameButton: HTMLButtonElement;
}

function createGuessOctaveNavigation(): GuessOctaveNavigationView {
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
  element.className = "octave-game-navigation";
  element.append(backButton, startNewGameButton);
  return { element, backButton, startNewGameButton };
}

interface GuessOctaveActionsView {
  readonly element: HTMLDivElement;
  readonly replayButton: HTMLButtonElement;
  readonly hintButton: HTMLButtonElement;
  readonly nextRoundButton: HTMLButtonElement;
}

function createGuessOctaveActions(): GuessOctaveActionsView {
  const replayButton: HTMLButtonElement = document.createElement("button");
  replayButton.type = "button";
  replayButton.className = "btn btn-outline-primary";
  replayButton.textContent = "Replay";
  replayButton.disabled = true;
  const hintButton: HTMLButtonElement = document.createElement("button");
  hintButton.type = "button";
  hintButton.className = "btn btn-outline-primary";
  hintButton.textContent = "Hint";
  hintButton.disabled = true;
  const nextRoundButton: HTMLButtonElement = document.createElement("button");
  nextRoundButton.type = "button";
  nextRoundButton.className = "btn btn-primary";
  nextRoundButton.textContent = "Next round";
  nextRoundButton.hidden = true;
  const element: HTMLDivElement = document.createElement("div");
  element.className = "octave-game-actions";
  element.append(replayButton, hintButton, nextRoundButton);
  return { element, replayButton, hintButton, nextRoundButton };
}

/**
 * Builds the guess-octave game view with octave range, hints, and keyboard guesses.
 * @returns The guess-octave view elements and control bindings.
 */
export function createGuessOctaveView(): GuessOctaveView {
  ensureGuessFeedbackStyles();
  const styles: HTMLStyleElement = document.createElement("style");
  styles.textContent = `
    .octave-game-settings {
      background: #fff;
      border: 1px solid #e7e8f0;
      border-radius: 1.25rem;
      box-shadow: 0 18px 48px #29316a0c;
      padding: clamp(1.25rem, 3vw, 2.25rem);
    }
    .octave-game-settings h1 {
      margin-top: 0.75rem;
    }
    .octave-game-navigation {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
    }
    .octave-game-navigation button[hidden],
    .octave-game-controls[hidden],
    .octave-game-panel[hidden],
    .octave-game-actions button[hidden] {
      display: none;
    }
    .octave-game-controls {
      align-items: start;
      display: grid;
      gap: 1rem;
      margin: 1.5rem 0 0.5rem;
      max-width: 34rem;
    }
    .octave-game-controls fieldset,
    .octave-game-controls .octave-range-options {
      background: #f8f9fc;
      border: 1px solid #e5e6ee;
      border-radius: 0.75rem;
      margin: 0;
      min-width: 13rem;
      padding: 1rem;
      width: 100%;
    }
    .octave-game-controls .octave-range-options legend {
      font-weight: 600;
      margin-bottom: 0.75rem;
      padding: 0 0.25rem;
    }
    .octave-game-controls .octave-range-options label {
      align-items: center;
      display: inline-flex;
      gap: 0.4rem;
      margin: 0.25rem 0.75rem 0.25rem 0;
    }
    .octave-game-controls > label {
      background: #f8f9fc;
      border: 1px solid #e5e6ee;
      border-radius: 0.75rem;
      display: grid;
      font-weight: 600;
      gap: 0.5rem;
      padding: 0.85rem 1rem;
      width: 100%;
    }
    .octave-game-controls > label input {
      max-width: 12rem;
    }
    .octave-game-controls > button {
      justify-self: start;
    }
    .octave-game-controls > output {
      width: 100%;
    }
    .octave-game-panel {
      margin-top: 1.5rem;
    }
    .octave-game-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
      margin: 1rem 0;
    }
    .octave-game-actions button,
    .octave-game-controls button {
      cursor: pointer;
      padding: 0.35rem 0.75rem;
    }
    .octave-game-guess {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
      list-style: none;
      margin: 0.5rem 0;
      padding: 0;
    }
    .octave-game-guess button {
      cursor: default;
      padding: 0.3rem 0.6rem;
    }
    .octave-game-keyboard .piano-key.guess-feedback--correct,
    .octave-game-keyboard .piano-key.guess-feedback--incorrect {
      color: #fff;
      font-weight: 700;
      z-index: 3;
    }
    .octave-game-keyboard .piano-key.guess-feedback--correct {
      background: #188038;
      border-color: #0b5c27;
    }
    .octave-game-keyboard .piano-key.guess-feedback--incorrect {
      background: #d93025;
      border-color: #a50e0e;
    }
    .octave-game-keyboard .piano-key.octave-target-key {
      box-shadow: inset 0 0 0 4px #ffd166, inset 0 0 0 7px #654000;
    }
    .octave-game-keyboard .piano-key.guess-feedback--correct.octave-target-key {
      box-shadow: inset 0 0 0 4px #ffd166, inset 0 0 0 7px #654000;
    }
    .octave-game-stats {
      display: block;
      margin-top: 0.75rem;
    }
    .octave-game-stats[hidden] {
      display: none;
    }
    .octave-game-status {
      font-weight: 600;
      margin-top: 1rem;
    }
    .octave-game-details {
      margin-top: 0.75rem;
    }
  `;
  document.head.append(styles);

  const element: HTMLElement = document.createElement("section");
  element.className = "octave-game-view";
  element.hidden = true;

  const settingsPanel: HTMLElement = document.createElement("section");
  settingsPanel.className = "octave-game-settings";

  const navigation: GuessOctaveNavigationView = createGuessOctaveNavigation();

  const heading: HTMLHeadingElement = document.createElement("h1");
  heading.textContent = "Guess octave";
  const instructions: HTMLParagraphElement = document.createElement("p");
  instructions.textContent =
    "Listen to the note, then click any key of the octave it belongs to. The clicked octave plays the heard pitch in that octave.";

  const form: HTMLFormElement = document.createElement("form");
  form.id = "octave-game-controls";
  form.className = "octave-game-controls";
  const octaveFieldset: OctaveFieldsetView = createOctaveFieldset(
    "octave-game",
    "Octave range for the notes",
    [2, 3, 4],
    false,
  );

  const hintLimit: NumberControlView = createNumberControl(
    "octave-game-hint-limit",
    "Allowed hints per round (0–10)",
    0,
    10,
    1,
  );
  const guessLimit: NumberControlView = createNumberControl(
    "octave-game-guess-limit",
    "Allowed guesses (1–10)",
    1,
    10,
    1,
  );
  const roundLimit: NumberControlView = createNumberControl(
    "octave-game-round-limit",
    "Rounds per game (1–50)",
    1,
    50,
    5,
  );

  const startButton: HTMLButtonElement = createPrimarySubmitButton("Start new game");
  const settingsStatus: HTMLOutputElement = createLiveStatus("octave-game-status");
  form.append(
    octaveFieldset.fieldset,
    hintLimit.label,
    guessLimit.label,
    roundLimit.label,
    startButton,
    settingsStatus,
  );

  const gamePanel: HTMLElement = document.createElement("section");
  gamePanel.className = "octave-game-panel";
  gamePanel.hidden = true;

  const actions: GuessOctaveActionsView = createGuessOctaveActions();

  const keyboardContainer: HTMLDivElement = document.createElement("div");
  keyboardContainer.className = "octave-game-keyboard";
  const attemptsOutput: HTMLOutputElement = document.createElement("output");
  attemptsOutput.textContent = "Guesses used: 0 / 3";
  attemptsOutput.setAttribute("aria-live", "polite");
  const hintsOutput: HTMLOutputElement = document.createElement("output");
  hintsOutput.textContent = "Hints used: 0 / 3";
  hintsOutput.setAttribute("aria-live", "polite");
  const roundOutput: HTMLOutputElement = document.createElement("output");
  roundOutput.className = "octave-game-round";
  roundOutput.textContent = "Round: 0 / 0";
  roundOutput.setAttribute("aria-live", "polite");
  const scoreOutput: HTMLOutputElement = document.createElement("output");
  scoreOutput.className = "octave-game-score";
  scoreOutput.textContent = "Score: 0";
  scoreOutput.setAttribute("aria-live", "polite");
  const statsOutput: HTMLOutputElement = document.createElement("output");
  statsOutput.className = "octave-game-stats";
  statsOutput.setAttribute("aria-live", "polite");
  statsOutput.hidden = true;
  const guessHeading: HTMLHeadingElement = document.createElement("h2");
  guessHeading.textContent = "Your guesses";
  const guessList: HTMLOListElement = document.createElement("ol");
  guessList.className = "octave-game-guess guess-feedback-list";
  const status: HTMLOutputElement = createLiveStatus("octave-game-status");
  const details: HTMLDivElement = document.createElement("div");
  details.className = "octave-game-details";
  details.setAttribute("aria-live", "polite");

  settingsPanel.append(navigation.element, heading, instructions, form);
  gamePanel.append(
    actions.element,
    keyboardContainer,
    attemptsOutput,
    hintsOutput,
    roundOutput,
    scoreOutput,
    guessHeading,
    guessList,
    status,
    details,
    statsOutput,
  );
  element.append(settingsPanel, gamePanel);

  return {
    element,
    settingsPanel,
    backButton: navigation.backButton,
    startNewGameButton: navigation.startNewGameButton,
    form,
    octaveFieldset,
    hintLimitInput: hintLimit.input,
    guessLimitInput: guessLimit.input,
    roundLimitInput: roundLimit.input,
    settingsStatus,
    startButton,
    gamePanel,
    replayButton: actions.replayButton,
    hintButton: actions.hintButton,
    nextRoundButton: actions.nextRoundButton,
    keyboardContainer,
    guessList,
    attemptsOutput,
    hintsOutput,
    statsOutput,
    roundOutput,
    scoreOutput,
    status,
    details,
  };
}
