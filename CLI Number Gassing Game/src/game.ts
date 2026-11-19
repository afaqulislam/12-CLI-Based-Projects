export interface GuessingGameOptions {
  min?: number;
  max?: number;
  maxAttempts?: number;
  target?: number;
}

export type GuessResult = "correct" | "low" | "high";

export interface GuessFeedback {
  result: GuessResult;
  attemptsLeft: number;
  message: string;
}

export class GameError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "GameError";
  }
}

export function randomInt(min: number, max: number, random: () => number = Math.random): number {
  if (!Number.isInteger(min) || !Number.isInteger(max) || min >= max) {
    throw new GameError("The range must be two integers with min < max.");
  }

  const span = max - min + 1;
  const value = Math.floor(random() * span) + min;

  return Math.min(max, Math.max(min, value));
}

export class GuessingGame {
  readonly min: number;
  readonly max: number;
  readonly maxAttempts: number;
  readonly target: number;

  private attemptsUsed = 0;
  private solvedFlag = false;

  constructor(options: GuessingGameOptions = {}) {
    const min = options.min ?? 1;
    const max = options.max ?? 10;
    const maxAttempts = options.maxAttempts ?? 5;

    if (!Number.isInteger(min) || !Number.isInteger(max) || min >= max) {
      throw new GameError("The range must be two integers with min < max.");
    }

    if (!Number.isInteger(maxAttempts) || maxAttempts < 1) {
      throw new GameError("Maximum attempts must be a positive integer.");
    }

    const target = options.target ?? randomInt(min, max);

    if (!Number.isInteger(target) || target < min || target > max) {
      throw new GameError(`The target must be an integer between ${min} and ${max}.`);
    }

    this.min = min;
    this.max = max;
    this.maxAttempts = maxAttempts;
    this.target = target;
  }

  get attemptsLeft(): number {
    return Math.max(0, this.maxAttempts - this.attemptsUsed);
  }

  get solved(): boolean {
    return this.solvedFlag;
  }

  get isOver(): boolean {
    return this.solvedFlag || this.attemptsLeft === 0;
  }

  guess(value: number): GuessFeedback {
    if (this.isOver) {
      throw new GameError("The game is already over.");
    }

    if (!Number.isInteger(value) || value < this.min || value > this.max) {
      throw new GameError(`Your guess must be an integer between ${this.min} and ${this.max}.`);
    }

    this.attemptsUsed += 1;

    if (value === this.target) {
      this.solvedFlag = true;
      return {
        result: "correct",
        attemptsLeft: this.attemptsLeft,
        message: `Congratulations! You guessed the number ${this.target}.`,
      };
    }

    if (value < this.target) {
      return {
        result: "low",
        attemptsLeft: this.attemptsLeft,
        message: `Too low. You have ${this.attemptsLeft} attempt(s) left.`,
      };
    }

    return {
      result: "high",
      attemptsLeft: this.attemptsLeft,
      message: `Too high. You have ${this.attemptsLeft} attempt(s) left.`,
    };
  }
}
