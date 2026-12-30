import { localize } from "../localization";
import { EndGameView } from "./endGameView";
import type { GameStats } from "./gameStats";

export interface GameLifecycleView {
  readonly element: HTMLElement;
  readonly settingsPanel: HTMLElement;
  readonly gamePanel: HTMLElement;
  readonly form: HTMLFormElement;
  readonly startNewGameButton: HTMLButtonElement;
  readonly replayButton: HTMLButtonElement;
  readonly nextRoundButton: HTMLButtonElement;
  readonly status: HTMLElement;
}

/**
 * Attaches the shared next-round action, dispatching to the game-specific callbacks.
 * @param button The next-round button.
 * @param isFinalRound Whether the current round is the configured final round.
 * @param startNextRound Starts another round when the game is not finished.
 * @param endGame Ends the game after its final round.
 */
export function addNextRoundButtonListener(
  button: HTMLButtonElement,
  isFinalRound: () => boolean,
  startNextRound: () => void,
  endGame: () => void,
): void {
  button.addEventListener("click", (): void => {
    if (isFinalRound()) {
      endGame();
    } else {
      startNextRound();
    }
  });
}

/**
 * Restores shared game controls and removes any previous end-game summary.
 * @param view The game view with common lifecycle controls.
 * @param endGameView The summary view to remove, if present.
 */
export function resetGameView(
  view: GameLifecycleView,
  endGameView: EndGameView | undefined,
): void {
  endGameView?.element.remove();
  view.settingsPanel.hidden = false;
  view.gamePanel.hidden = true;
  view.form.hidden = false;
  view.startNewGameButton.hidden = true;
  view.status.textContent = "";
  view.replayButton.hidden = false;
  view.replayButton.disabled = true;
  view.nextRoundButton.hidden = true;
  view.nextRoundButton.textContent = localize("Next round");
}

/**
 * Captures game stats, invokes game-specific cleanup, and displays the shared summary.
 * @param view The game view to display the summary in.
 * @param stats The final game statistics.
 * @param resetGame Runs game-specific state and playback cleanup.
 * @returns The rendered end-game summary.
 */
export function showEndGame(
  view: GameLifecycleView,
  stats: GameStats,
  resetGame: () => void,
): EndGameView {
  const summaryView: EndGameView = new EndGameView(stats.summary());
  resetGame();
  view.settingsPanel.hidden = true;
  view.gamePanel.hidden = true;
  view.element.append(summaryView.element);
  return summaryView;
}
