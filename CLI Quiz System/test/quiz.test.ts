import { describe, expect, it } from "vitest";
import { QUESTIONS, formatScore, getQuestions, gradeQuiz, type Question } from "../src/quiz.js";

const sample: readonly Question[] = [
  { id: "a", prompt: "A?", choices: ["1", "2"], answer: "1" },
  { id: "b", prompt: "B?", choices: ["x", "y"], answer: "y" },
  { id: "c", prompt: "C?", choices: ["m", "n"], answer: "n" },
];

describe("getQuestions", () => {
  it("returns the built-in question bank", () => {
    expect(getQuestions()).toHaveLength(5);
    expect(getQuestions()).toEqual(QUESTIONS);
  });

  it("returns a copy so callers cannot mutate the bank", () => {
    const copy = getQuestions() as Question[];
    copy.pop();
    expect(getQuestions()).toHaveLength(5);
  });
});

describe("gradeQuiz", () => {
  it("scores all correct answers", () => {
    const result = gradeQuiz(sample, { a: "1", b: "y", c: "n" });
    expect(result.score).toBe(3);
    expect(result.total).toBe(3);
    expect(result.percentage).toBe(100);
    expect(result.records.every((record) => record.correct)).toBe(true);
  });

  it("scores all wrong answers", () => {
    const result = gradeQuiz(sample, { a: "2", b: "x", c: "m" });
    expect(result.score).toBe(0);
    expect(result.percentage).toBe(0);
  });

  it("counts unanswered questions as wrong", () => {
    const result = gradeQuiz(sample, { a: "1" });
    expect(result.score).toBe(1);
    expect(result.records[1]?.answer).toBeUndefined();
    expect(result.records[1]?.correct).toBe(false);
  });

  it("computes fractional percentages", () => {
    const result = gradeQuiz(sample, { a: "1", b: "y", c: "m" });
    expect(result.score).toBe(2);
    expect(result.percentage).toBe(66.7);
  });

  it("handles an empty question bank", () => {
    const result = gradeQuiz([], {});
    expect(result.score).toBe(0);
    expect(result.total).toBe(0);
    expect(result.percentage).toBe(0);
  });
});

describe("formatScore", () => {
  it("formats the score line", () => {
    expect(formatScore(gradeQuiz(sample, { a: "1", b: "y", c: "n" }))).toBe("3/3 (100%)");
  });
});
