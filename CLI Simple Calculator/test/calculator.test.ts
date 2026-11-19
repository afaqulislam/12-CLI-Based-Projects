import { describe, expect, it } from "vitest";
import {
  OPERATORS,
  calculate,
  describeCalculation,
  formatNumber,
  isOperator,
} from "../src/calculator.js";

describe("calculate", () => {
  it("adds two numbers", () => {
    expect(calculate(2, 3, "add")).toBe(5);
  });

  it("subtracts two numbers", () => {
    expect(calculate(10, 4, "subtract")).toBe(6);
  });

  it("multiplies two numbers", () => {
    expect(calculate(6, 7, "multiply")).toBe(42);
  });

  it("divides two numbers", () => {
    expect(calculate(9, 3, "divide")).toBe(3);
  });

  it("calculates a modulo", () => {
    expect(calculate(10, 3, "modulo")).toBe(1);
  });

  it("handles negative and decimal numbers", () => {
    expect(calculate(-2.5, 4, "multiply")).toBe(-10);
  });

  it("throws when dividing by zero", () => {
    expect(() => calculate(5, 0, "divide")).toThrow(/divide by zero/i);
  });

  it("throws when taking a modulo by zero", () => {
    expect(() => calculate(5, 0, "modulo")).toThrow(/divisor of zero/i);
  });

  it("throws for non-finite operands", () => {
    expect(() => calculate(Number.NaN, 2, "add")).toThrow(TypeError);
    expect(() => calculate(Number.POSITIVE_INFINITY, 2, "add")).toThrow(TypeError);
  });
});

describe("isOperator", () => {
  it("recognises every supported operator", () => {
    for (const operator of OPERATORS) {
      expect(isOperator(operator)).toBe(true);
    }
  });

  it("rejects unknown operators", () => {
    expect(isOperator("power")).toBe(false);
    expect(isOperator("")).toBe(false);
  });
});

describe("describeCalculation", () => {
  it("renders a readable expression", () => {
    expect(describeCalculation(8, 2, "divide")).toBe("8 ÷ 2");
  });
});

describe("formatNumber", () => {
  it("keeps integers clean", () => {
    expect(formatNumber(42)).toBe("42");
  });

  it("trims floating point noise", () => {
    expect(formatNumber(0.1 + 0.2)).toBe("0.3");
  });

  it("rejects non-finite results", () => {
    expect(() => formatNumber(Number.NaN)).toThrow(TypeError);
  });
});
