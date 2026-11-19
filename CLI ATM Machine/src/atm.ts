export const FAST_CASH_OPTIONS = [500, 1000, 2000, 5000, 10000] as const;

export type FastCashAmount = (typeof FAST_CASH_OPTIONS)[number];

export type TransactionKind = "deposit" | "withdrawal";

export interface Transaction {
  readonly kind: TransactionKind;
  readonly amount: number;
  readonly balanceAfter: number;
  readonly at: string;
}

export interface Account {
  readonly id: string;
  readonly pin: string;
  balance: number;
}

export interface AtmOptions {
  now?: () => Date;
}

const PIN_PATTERN = /^\d{4}$/;

export class AtmError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AtmError";
  }
}

export function toMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function formatMoney(value: number): string {
  if (!Number.isFinite(value)) {
    throw new TypeError("Money value must be a finite number.");
  }

  return `$${value.toFixed(2)}`;
}

export function assertPositiveAmount(amount: number): number {
  if (typeof amount !== "number" || !Number.isFinite(amount)) {
    throw new AtmError("Amount must be a finite number.");
  }

  if (amount <= 0) {
    throw new AtmError("Amount must be greater than zero.");
  }

  return toMoney(amount);
}

export function isFastCashAmount(amount: number): amount is FastCashAmount {
  return (FAST_CASH_OPTIONS as readonly number[]).includes(amount);
}

export class Atm {
  private readonly account: Account;
  private readonly now: () => Date;
  private readonly records: Transaction[] = [];

  constructor(account: Account, options: AtmOptions = {}) {
    if (!PIN_PATTERN.test(account.pin)) {
      throw new AtmError("PIN must be exactly 4 digits.");
    }

    if (!Number.isFinite(account.balance) || account.balance < 0) {
      throw new AtmError("Opening balance must be a non-negative number.");
    }

    this.account = { ...account, balance: toMoney(account.balance) };
    this.now = options.now ?? (() => new Date());
  }

  get balance(): number {
    return this.account.balance;
  }

  get accountId(): string {
    return this.account.id;
  }

  authenticate(pin: string): boolean {
    return pin === this.account.pin;
  }

  withdraw(amount: number): Transaction {
    const value = assertPositiveAmount(amount);

    if (value > this.account.balance) {
      throw new AtmError(
        `Insufficient funds. Available balance is ${formatMoney(this.account.balance)}.`,
      );
    }

    this.account.balance = toMoney(this.account.balance - value);
    return this.record("withdrawal", value);
  }

  fastCash(amount: number): Transaction {
    if (!isFastCashAmount(amount)) {
      throw new AtmError(
        `Invalid fast-cash amount. Choose one of: ${FAST_CASH_OPTIONS.join(", ")}.`,
      );
    }

    return this.withdraw(amount);
  }

  deposit(amount: number): Transaction {
    const value = assertPositiveAmount(amount);
    this.account.balance = toMoney(this.account.balance + value);
    return this.record("deposit", value);
  }

  checkBalance(): number {
    return this.account.balance;
  }

  history(): readonly Transaction[] {
    return [...this.records];
  }

  private record(kind: TransactionKind, amount: number): Transaction {
    const transaction: Transaction = {
      kind,
      amount,
      balanceAfter: this.account.balance,
      at: this.now().toISOString(),
    };
    this.records.push(transaction);
    return transaction;
  }
}
