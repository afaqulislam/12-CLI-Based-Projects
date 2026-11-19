export type TransactionType = "deposit" | "withdrawal";

export interface Transaction {
  readonly type: TransactionType;
  readonly amount: number;
  readonly fee: number;
  readonly balanceAfter: number;
  readonly at: string;
}

export interface BankAccountOptions {
  now?: () => Date;
}

export interface CustomerOptions {
  id: string;
  firstName: string;
  lastName: string;
  age: number;
  mobileNumber: string;
  account: BankAccount;
}

export const DEPOSIT_FEE_THRESHOLD = 100;
export const DEPOSIT_FEE = 1;

export class BankError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "BankError";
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
    throw new BankError("Amount must be a finite number.");
  }

  if (amount <= 0) {
    throw new BankError("Amount must be greater than zero.");
  }

  return toMoney(amount);
}

export class BankAccount {
  readonly accountNumber: number;

  private balanceAmount: number;
  private readonly records: Transaction[] = [];
  private readonly now: () => Date;

  constructor(accountNumber: number, openingBalance: number, options: BankAccountOptions = {}) {
    if (!Number.isInteger(accountNumber) || accountNumber <= 0) {
      throw new BankError("Account number must be a positive integer.");
    }

    if (!Number.isFinite(openingBalance) || openingBalance < 0) {
      throw new BankError("Opening balance must be a non-negative number.");
    }

    this.accountNumber = accountNumber;
    this.balanceAmount = toMoney(openingBalance);
    this.now = options.now ?? (() => new Date());
  }

  get balance(): number {
    return this.balanceAmount;
  }

  deposit(amount: number): Transaction {
    const value = assertPositiveAmount(amount);
    const fee = value > DEPOSIT_FEE_THRESHOLD ? DEPOSIT_FEE : 0;

    if (value - fee <= 0) {
      throw new BankError("Deposit amount must be greater than the service fee.");
    }

    this.balanceAmount = toMoney(this.balanceAmount + value - fee);
    return this.record("deposit", value, fee);
  }

  withdraw(amount: number): Transaction {
    const value = assertPositiveAmount(amount);

    if (value > this.balanceAmount) {
      throw new BankError(
        `Insufficient funds. Available balance is ${formatMoney(this.balanceAmount)}.`,
      );
    }

    this.balanceAmount = toMoney(this.balanceAmount - value);
    return this.record("withdrawal", value, 0);
  }

  checkBalance(): number {
    return this.balanceAmount;
  }

  history(): readonly Transaction[] {
    return [...this.records];
  }

  private record(type: TransactionType, amount: number, fee: number): Transaction {
    const transaction: Transaction = {
      type,
      amount,
      fee,
      balanceAfter: this.balanceAmount,
      at: this.now().toISOString(),
    };

    this.records.push(transaction);
    return transaction;
  }
}

function assertText(value: string, label: string): string {
  if (typeof value !== "string" || value.trim() === "") {
    throw new BankError(`${label} must be a non-empty string.`);
  }

  return value.trim();
}

export class Customer {
  readonly id: string;
  readonly firstName: string;
  readonly lastName: string;
  readonly age: number;
  readonly mobileNumber: string;
  readonly account: BankAccount;

  constructor(options: CustomerOptions) {
    if (!Number.isInteger(options.age) || options.age < 1 || options.age > 120) {
      throw new BankError("Customer age must be a whole number between 1 and 120.");
    }

    this.id = assertText(options.id, "Customer ID");
    this.firstName = assertText(options.firstName, "First name");
    this.lastName = assertText(options.lastName, "Last name");
    this.age = options.age;
    this.mobileNumber = assertText(options.mobileNumber, "Mobile number");
    this.account = options.account;
  }

  get fullName(): string {
    return `${this.firstName} ${this.lastName}`;
  }
}

export class Bank {
  private readonly customers: Customer[] = [];

  addCustomer(customer: Customer): void {
    const exists = this.customers.some(
      (item) => item.account.accountNumber === customer.account.accountNumber,
    );

    if (exists) {
      throw new BankError(
        `An account with number ${customer.account.accountNumber} already exists.`,
      );
    }

    this.customers.push(customer);
  }

  findCustomerByAccount(accountNumber: number): Customer | undefined {
    return this.customers.find((customer) => customer.account.accountNumber === accountNumber);
  }

  listCustomers(): readonly Customer[] {
    return [...this.customers];
  }
}
