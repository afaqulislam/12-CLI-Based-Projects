import { describe, expect, it } from "vitest";
import { GuessingGame, GameError, randomInt } from "../src/game.js";

describe("randomInt", () => {
  it("stays within the inclusive range", () => {
    expect(randomInt(1, 10, () => 0)).toBe(1);
    expect(randomInt(1, 10, () => 0.999999)).toBe(10);
  });

  it("rejects invalid ranges", () => {
    expect(() => randomInt(10, 1)).toThrow(GameError);
    expect(() => randomInt(1.5, 10)).toThrow(GameError);
  });
});

describe("GuessingGame", () => {
  it("creates a deterministic target", () => {
    const game = new GuessingGame({ target: 5, maxAttempts: 3 });
    expect(game.target).toBe(5);
    expect(game.attemptsLeft).toBe(3);
    expect(game.isOver).toBe(false);
  });

  it("reports low and high guesses", () => {
    const game = new GuessingGame({ target: 5, maxAttempts: 5 });

    const low = game.guess(3);
    expect(low.result).toBe("low");
    expect(low.attemptsLeft).toBe(4);
    expect(low.message).toMatch(/too low/i);

    const high = game.guess(8);
    expect(high.result).toBe("high");
    expect(high.attemptsLeft).toBe(3);
    expect(high.message).toMatch(/too high/i);
  });

  it("wins when the target is guessed", () => {
    const game = new GuessingGame({ target: 5, maxAttempts: 5 });
    const feedback = game.guess(5);

    expect(feedback.result).toBe("correct");
    expect(game.solved).toBe(true);
    expect(game.isOver).toBe(true);
  });

  it("ends when attempts run out", () => {
    const game = new GuessingGame({ target: 5, maxAttempts: 2 });
    game.guess(1);
    game.guess(2);

    expect(game.attemptsLeft).toBe(0);
    expect(game.isOver).toBe(true);
    expect(() => game.guess(5)).toThrow(/already over/i);
  });

  it("rejects out-of-range and non-integer guesses", () => {
    const game = new GuessingGame({ target: 5, maxAttempts: 5 });
    expect(() => game.guess(0)).toThrow(GameError);
    expect(() => game.guess(11)).toThrow(GameError);
    expect(() => game.guess(2.5)).toThrow(GameError);
  });

  it("supports custom ranges", () => {
    const game = new GuessingGame({ min: 100, max: 200, target: 150, maxAttempts: 10 });
    expect(game.guess(120).result).toBe("low");
    expect(game.guess(180).result).toBe("high");
    expect(game.guess(150).result).toBe("correct");
  });

  it("validates constructor options", () => {
    expect(() => new GuessingGame({ min: 10, max: 1 })).toThrow(GameError);
    expect(() => new GuessingGame({ maxAttempts: 0 })).toThrow(GameError);
    expect(() => new GuessingGame({ target: 50 })).toThrow(GameError);
  });
});
