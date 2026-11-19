import { describe, expect, it } from "vitest";
import {
  CURRENCIES,
  convert,
  formatAmount,
  formatRate,
  getRate,
  isCurrency,
} from "../src/converter.js";

describe("convert", () => {
  it("converts USD to PKR", () => {
    expect(convert(100, "USD", "PKR")).toBe(28000);
  });

  it("converts USD to EUR", () => {
    expect(convert(100, "USD", "EUR")).toBeCloseTo(91, 5);
  });

  it("round-trips between currencies", () => {
    const eur = convert(100, "USD", "EUR");
    expect(convert(eur, "EUR", "USD")).toBeCloseTo(100, 10);
  });

  it("returns the same amount for identical currencies", () => {
    for (const code of CURRENCIES) {
      expect(convert(42.5, code, code)).toBeCloseTo(42.5, 10);
    }
  });

  it("allows zero", () => {
    expect(convert(0, "GBP", "INR")).toBe(0);
  });

  it("rejects negative and non-finite amounts", () => {
    expect(() => convert(-1, "USD", "PKR")).toThrow(RangeError);
    expect(() => convert(Number.NaN, "USD", "PKR")).toThrow(TypeError);
  });

  it("rejects unsupported currencies", () => {
    expect(() => convert(10, "USD", "XYZ")).toThrow(RangeError);
    expect(() => convert(10, "XYZ", "USD")).toThrow(RangeError);
  });
});

describe("getRate", () => {
  it("returns the cross rate", () => {
    expect(getRate("USD", "PKR")).toBe(280);
    expect(getRate("PKR", "USD")).toBeCloseTo(1 / 280, 10);
  });
});

describe("isCurrency", () => {
  it("accepts supported codes and rejects others", () => {
    expect(isCurrency("PKR")).toBe(true);
    expect(isCurrency("INR")).toBe(true);
    expect(isCurrency("ABC")).toBe(false);
    expect(isCurrency("usd")).toBe(false);
  });
});

describe("formatting", () => {
  it("formats amounts with two decimals", () => {
    expect(formatAmount(28000, "PKR")).toBe("28,000.00 PKR");
    expect(formatAmount(91, "EUR")).toBe("91.00 EUR");
  });

  it("formats the exchange rate", () => {
    expect(formatRate("USD", "PKR")).toBe("1 USD = 280.0000 PKR");
  });
});
