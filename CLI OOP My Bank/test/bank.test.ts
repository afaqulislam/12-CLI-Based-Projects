import { describe, expect, it } from "vitest";
import {
  Bank,
  BankAccount,
  BankError,
  Customer,
  DEPOSIT_FEE,
  DEPOSIT_FEE_THRESHOLD,
  assertPositiveAmount,
  formatMoney,
  toMoney,
} from "../src/bank.js";

const fixedNow = () => new Date("2026-01-01T00:00:00.000Z");

function createAccount(balance = 1000): BankAccount {
  return new BankAccount(1001, balance, { now: fixedNow });
}

describe("BankAccount construction", () => {
  it("creates a valid account", () => {
    const account = createAccount();
    expect(account.accountNumber).toBe(1001);
    expect(account.balance).toBe(1000);
  });

  it("rejects invalid account numbers and balances", () => {
    expect(() => new BankAccount(0, 100)).toThrow(BankError);
    expect(() => new BankAccount(1.5, 100)).toThrow(BankError);
    expect(() => new BankAccount(1001, -1)).toThrow(BankError);
  });
});

describe("deposits", () => {
  it("does not charge a fee at or below the threshold", () => {
    const account = createAccount(0);
    const transaction = account.deposit(DEPOSIT_FEE_THRESHOLD);

    expect(transaction.fee).toBe(0);
    expect(transaction.amount).toBe(DEPOSIT_FEE_THRESHOLD);
    expect(account.balance).toBe(DEPOSIT_FEE_THRESHOLD);
  });

  it("charges a fee above the threshold", () => {
    const account = createAccount(0);
    const transaction = account.deposit(DEPOSIT_FEE_THRESHOLD + 150);

    expect(transaction.fee).toBe(DEPOSIT_FEE);
    expect(transaction.amount).toBe(250);
    expect(transaction.balanceAfter).toBe(249);
    expect(account.balance).toBe(249);
  });

  it("records the timestamp", () => {
    const account = createAccount(0);
    expect(account.deposit(50).at).toBe("2026-01-01T00:00:00.000Z");
  });

  it("rejects invalid amounts", () => {
    const account = createAccount();
    expect(() => account.deposit(0)).toThrow(BankError);
    expect(() => account.deposit(-5)).toThrow(BankError);
    expect(() => account.deposit(Number.NaN)).toThrow(BankError);
  });
});

describe("withdrawals", () => {
  it("reduces the balance and records the transaction", () => {
    const account = createAccount();
    const transaction = account.withdraw(400);

    expect(transaction.type).toBe("withdrawal");
    expect(transaction.fee).toBe(0);
    expect(transaction.balanceAfter).toBe(600);
    expect(account.checkBalance()).toBe(600);
  });

  it("prevents overdrawing", () => {
    const account = createAccount(100);
    expect(() => account.withdraw(101)).toThrow(/insufficient funds/i);
    expect(account.balance).toBe(100);
    expect(account.history()).toHaveLength(0);
  });

  it("handles decimal amounts without floating point drift", () => {
    const account = createAccount(1);
    account.withdraw(0.1);
    account.withdraw(0.2);
    expect(account.balance).toBe(0.7);
  });
});

describe("history", () => {
  it("returns a copy of the records", () => {
    const account = createAccount();
    account.deposit(10);

    const history = account.history() as unknown as Array<unknown>;
    history.push({});
    expect(account.history()).toHaveLength(1);
  });
});

describe("Customer", () => {
  it("builds a full name and validates fields", () => {
    const customer = new Customer({
      id: "C-1",
      firstName: "Afaq",
      lastName: "Khan",
      age: 24,
      mobileNumber: "+923332223334",
      account: createAccount(),
    });

    expect(customer.fullName).toBe("Afaq Khan");
  });

  it("rejects invalid customers", () => {
    expect(
      () =>
        new Customer({
          id: "",
          firstName: "Afaq",
          lastName: "Khan",
          age: 24,
          mobileNumber: "1",
          account: createAccount(),
        }),
    ).toThrow(BankError);

    expect(
      () =>
        new Customer({
          id: "C-1",
          firstName: "Afaq",
          lastName: "Khan",
          age: 200,
          mobileNumber: "1",
          account: createAccount(),
        }),
    ).toThrow(BankError);
  });
});

describe("Bank", () => {
  it("adds and finds customers", () => {
    const bank = new Bank();
    const account = createAccount();
    const customer = new Customer({
      id: "C-1",
      firstName: "Afaq",
      lastName: "Khan",
      age: 24,
      mobileNumber: "1",
      account,
    });

    bank.addCustomer(customer);
    expect(bank.findCustomerByAccount(1001)).toBe(customer);
    expect(bank.findCustomerByAccount(9999)).toBeUndefined();
    expect(bank.listCustomers()).toHaveLength(1);
  });

  it("rejects duplicate account numbers", () => {
    const bank = new Bank();
    const customer = new Customer({
      id: "C-1",
      firstName: "Afaq",
      lastName: "Khan",
      age: 24,
      mobileNumber: "1",
      account: createAccount(),
    });

    bank.addCustomer(customer);
    expect(() => bank.addCustomer(customer)).toThrow(/already exists/i);
  });
});

describe("money helpers", () => {
  it("rounds and formats money", () => {
    expect(toMoney(0.1 + 0.2)).toBe(0.3);
    expect(formatMoney(1234.5)).toBe("$1234.50");
  });

  it("validates positive amounts", () => {
    expect(assertPositiveAmount(10)).toBe(10);
    expect(() => assertPositiveAmount(0)).toThrow(BankError);
  });
});
