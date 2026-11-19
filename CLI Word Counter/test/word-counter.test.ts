import { describe, expect, it } from "vitest";
import { analyzeText, formatReadingTime } from "../src/word-counter.js";

describe("analyzeText", () => {
  it("counts words, characters and sentences", () => {
    const stats = analyzeText("Hello world. This is a test!");
    expect(stats.words).toBe(6);
    expect(stats.sentences).toBe(2);
    expect(stats.characters).toBe(28);
    expect(stats.charactersNoSpaces).toBe(23);
  });

  it("normalises repeated whitespace", () => {
    expect(analyzeText("one    two\tthree").words).toBe(3);
  });

  it("counts multiple lines", () => {
    const stats = analyzeText("line one\nline two\nline three");
    expect(stats.lines).toBe(3);
    expect(stats.words).toBe(6);
  });

  it("handles empty input", () => {
    const stats = analyzeText("   ");
    expect(stats.words).toBe(0);
    expect(stats.lines).toBe(0);
    expect(stats.sentences).toBe(0);
    expect(stats.readingTimeSeconds).toBe(0);
  });

  it("estimates reading time at 200 words per minute", () => {
    expect(analyzeText("word ".repeat(400)).readingTimeSeconds).toBe(120);
  });

  it("rejects invalid words-per-minute values", () => {
    expect(() => analyzeText("hello", 0)).toThrow(RangeError);
    expect(() => analyzeText("hello", -5)).toThrow(RangeError);
  });
});

describe("formatReadingTime", () => {
  it("formats zero, seconds, minutes and mixed values", () => {
    expect(formatReadingTime(0)).toBe("0s");
    expect(formatReadingTime(45)).toBe("45s");
    expect(formatReadingTime(120)).toBe("2m");
    expect(formatReadingTime(125)).toBe("2m 5s");
  });

  it("rejects negative values", () => {
    expect(() => formatReadingTime(-1)).toThrow(RangeError);
  });
});
