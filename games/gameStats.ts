export interface RoundStats {
  readonly wrongGuesses: number;
  readonly correctGuesses: number;
  readonly points: number;
}

export interface GameStatsSummary {
  readonly wrongGuesses: number;
  readonly correctGuesses: number;
  readonly points: number;
  readonly totalGuesses: number;
  readonly averageScorePerRound: number;
  readonly maximumScore: number;
  readonly rounds: number;
}

export interface GameStats {
  reset(): void;
  recordRound(round: RoundStats): void;
  summary(): GameStatsSummary;
  formatSummary(): string;
}

export class DefaultGameStats implements GameStats {
  protected wrongGuesses: number = 0;
  protected correctGuesses: number = 0;
  protected points: number = 0;
  protected totalGuesses: number = 0;
  protected maximumScore: number = 0;
  protected rounds: number = 0;

  reset(): void {
    this.wrongGuesses = 0;
    this.correctGuesses = 0;
    this.points = 0;
    this.totalGuesses = 0;
    this.maximumScore = 0;
    this.rounds = 0;
  }

  recordRound(round: RoundStats): void {
    this.wrongGuesses += round.wrongGuesses;
    this.correctGuesses += round.correctGuesses;
    this.points += round.points;
    this.totalGuesses += round.wrongGuesses + round.correctGuesses;
    this.maximumScore = Math.max(this.maximumScore, round.points);
    this.rounds += 1;
  }

  summary(): GameStatsSummary {
    return {
      wrongGuesses: this.wrongGuesses,
      correctGuesses: this.correctGuesses,
      points: this.points,
      totalGuesses: this.totalGuesses,
      averageScorePerRound: this.rounds === 0 ? 0 : this.points / this.rounds,
      maximumScore: this.maximumScore,
      rounds: this.rounds,
    };
  }

  formatSummary(): string {
    const summary: GameStatsSummary = this.summary();
    return `Wrong guesses: ${summary.wrongGuesses}; Correct guesses: ${summary.correctGuesses}; Points: ${summary.points}; Total guesses: ${summary.totalGuesses}; Average score per round: ${summary.averageScorePerRound.toFixed(2)}; Maximum score: ${summary.maximumScore}; Rounds: ${summary.rounds}`;
  }
}

export class OctaveGameStats extends DefaultGameStats implements GameStats {
  recordRound(round: RoundStats): void {
    super.recordRound(round);
  }
}
