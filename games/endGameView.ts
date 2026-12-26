import type { GameStatsSummary } from "./gameStats";

export interface EndGameView {
  readonly element: HTMLElement;
  readonly backButton: HTMLButtonElement;
  show(summary: GameStatsSummary): void;
  hide(): void;
}

interface EndGameViewElements {
  readonly element: HTMLElement;
  readonly statsList: HTMLDListElement;
  readonly backButton: HTMLButtonElement;
}

function createEndGameViewElements(): EndGameViewElements {
  const element: HTMLElement = document.createElement("section");
  element.className = "end-game-view";
  element.hidden = true;

  const card: HTMLElement = document.createElement("div");
  card.className = "end-game-card";
  const heading: HTMLHeadingElement = document.createElement("h1");
  heading.textContent = "Game complete";
  const statsList: HTMLDListElement = document.createElement("dl");
  statsList.className = "end-game-stats";
  const backButton: HTMLButtonElement = document.createElement("button");
  backButton.type = "button";
  backButton.className = "btn btn-outline-secondary";
  backButton.textContent = "Back to keyboard";
  card.append(heading, statsList, backButton);
  element.append(card);
  return { element, statsList, backButton };
}

export function createEndGameView(): EndGameView {
  ensureEndGameStyles();
  const elements: EndGameViewElements = createEndGameViewElements();

  return {
    element: elements.element,
    backButton: elements.backButton,
    show(summary: GameStatsSummary): void {
      elements.statsList.replaceChildren(
        createStat("Wrong guesses", summary.wrongGuesses),
        createStat("Correct guesses", summary.correctGuesses),
        createStat("Points", summary.points),
        createStat("Total guesses", summary.totalGuesses),
        createStat("Average score per round", summary.averageScorePerRound.toFixed(2)),
        createStat("Maximum score", summary.maximumScore),
        createStat("Rounds", summary.rounds),
      );
      elements.element.hidden = false;
    },
    hide(): void {
      elements.element.hidden = true;
      elements.statsList.replaceChildren();
    },
  };
}

function createStat(label: string, value: string | number): HTMLElement {
  const wrapper: HTMLElement = document.createElement("div");
  const term: HTMLElement = document.createElement("dt");
  term.textContent = label;
  const description: HTMLElement = document.createElement("dd");
  description.textContent = String(value);
  wrapper.append(term, description);
  return wrapper;
}

function ensureEndGameStyles(): void {
  const styleId: string = "end-game-view-styles";
  if (document.getElementById(styleId)) {
    return;
  }
  const styles: HTMLStyleElement = document.createElement("style");
  styles.id = styleId;
  styles.textContent = `
    .end-game-view {
      padding: clamp(1.25rem, 4vw, 3rem);
    }
    .end-game-card {
      border: 2px solid #3f4149;
      border-radius: 0.5rem;
      margin: 0 auto;
      max-width: 34rem;
      padding: 1.5rem;
    }
    .end-game-card h1 {
      margin-top: 0;
    }
    .end-game-card button {
      margin-top: 1rem;
    }
    .end-game-stats {
      border: 1px solid #777981;
      border-radius: 0.25rem;
      margin: 0;
    }
    .end-game-stats div {
      display: grid;
      gap: 1rem;
      grid-template-columns: 1fr auto;
      padding: 0.55rem 0.75rem;
    }
    .end-game-stats div + div {
      border-top: 1px solid #777981;
    }
    .end-game-stats dt {
      font-weight: 600;
    }
    .end-game-stats dd {
      margin: 0;
    }
  `;
  document.head.append(styles);
}
