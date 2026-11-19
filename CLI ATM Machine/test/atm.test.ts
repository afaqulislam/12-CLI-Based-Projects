import { describe, expect, it } from "vitest";
import {
  Atm,
  AtmError,
  FAST_CASH_OPTIONS,
  assertPositiveAmount,
  formatMoney,
  isFastCashAmount,
  toMoney,
} from "../src/atm.js";

const fixedNow = () => new Date("2026-01-01T12:00:00.000Z");

function createAtm(balance = 1000): Atm {
  return new Atm({ id: "1001", pin: "1234", balance }, { now: fixedNow });
}

describe("Atm construction and authentication", () => {
  it("accepts a valid account", () => {
    const atm = createAtm();
    expect(atm.balance).toBe(1000);
    expect(atm.accountId).toBe("1001");
  });

  it("rejects an invalid PIN", () => {
    expect(() => new Atm({ id: "1", pin: "12", balance: 100 })).toThrow(AtmError);
    expect(() => new Atm({ id: "1", pin: "abcd", balance: 100 })).toThrow(AtmError);
  });

  it("rejects a negative balance", () => {
    expect(() => new Atm({ id: "1", pin: "1234", balance: -1 })).toThrow(AtmError);
  });

  it("authenticates only the correct PIN", () => {
    const atm = createAtm();
    expect(atm.authenticate("1234")).toBe(true);
    expect(atm.authenticate("0000")).toBe(false);
    expect(atm.authenticate("12345")).toBe(false);
  });
});

describe("withdrawals", () => {
  it("reduces the balance and records a transaction", () => {
    const atm = createAtm();
    const transaction = atm.withdraw(250);

    expect(atm.balance).toBe(750);
    expect(transaction.kind).toBe("withdrawal");
    expect(transaction.amount).toBe(250);
    expect(transaction.balanceAfter).toBe(750);
    expect(transaction.at).toBe("2026-01-01T12:00:00.000Z");
    expect(atm.history()).toHaveLength(1);
  });

  it("prevents overdrawing", () => {
    const atm = createAtm(100);
    expect(() => atm.withdraw(101)).toThrow(/insufficient funds/i);
    expect(atm.balance).toBe(100);
    expect(atm.history()).toHaveLength(0);
  });

  it("rejects invalid amounts", () => {
    const atm = createAtm();
    expect(() => atm.withdraw(0)).toThrow(AtmError);
    expect(() => atm.withdraw(-10)).toThrow(AtmError);
    expect(() => atm.withdraw(Number.NaN)).toThrow(AtmError);
  });

  it("deducts the exact amount, even with cents", () => {
    const atm = createAtm(100);
    atm.withdraw(0.1);
    atm.withdraw(0.2);
    expect(atm.balance).toBe(99.7);
  });
});

describe("fast cash", () => {
  it("only allows the fixed denominations", () => {
    const atm = createAtm(20000);
    for (const value of FAST_CASH_OPTIONS) {
      expect(isFastCashAmount(value)).toBe(true);
    }

    expect(() => atm.fastCash(750)).toThrow(/invalid fast-cash amount/i);
    expect(atm.fastCash(500).amount).toBe(500);
  });
});

describe("deposits", () => {
  it("increases the balance and records a transaction", () => {
    const atm = createAtm(100);
    const transaction = atm.deposit(50.5);
    expect(atm.balance).toBe(150.5);
    expect(transaction.kind).toBe("deposit");
    expect(transaction.balanceAfter).toBe(150.5);
  });
});

describe("history", () => {
  it("returns a copy of the records", () => {
    const atm = createAtm();
    atm.deposit(10);
    const history = atm.history() as unknown as Array<unknown>;
    history.push({});
    expect(atm.history()).toHaveLength(1);
  });
});

describe("money helpers", () => {
  it("rounds to two decimal places", () => {
    expect(toMoney(0.1 + 0.2)).toBe(0.3);
    expect(toMoney(10.005)).toBe(10.01);
  });

  it("formats money", () => {
    expect(formatMoney(1234.5)).toBe("$1234.50");
    expect(() => formatMoney(Number.NaN)).toThrow(TypeError);
  });

  it("validates positive amounts", () => {
    expect(assertPositiveAmount(10)).toBe(10);
    expect(() => assertPositiveAmount(0)).toThrow(AtmError);
  });
});
