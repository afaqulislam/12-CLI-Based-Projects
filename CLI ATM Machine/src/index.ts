#!/usr/bin/env node
import inquirer from "inquirer";
import {
  Atm,
  AtmError,
  FAST_CASH_OPTIONS,
  formatMoney,
  type FastCashAmount,
  type Transaction,
} from "./atm.js";

const MAX_PIN_ATTEMPTS = 3;

function printHistory(transactions: readonly Transaction[]): void {
  if (transactions.length === 0) {
    console.log("\nNo transactions yet.\n");
    return;
  }

  console.log("\n--- Transaction history ---");
  for (const transaction of transactions) {
    const sign = transaction.kind === "deposit" ? "+" : "-";
    console.log(
      `${transaction.at}  ${sign}${formatMoney(transaction.amount)}  balance: ${formatMoney(
        transaction.balanceAfter,
      )}`,
    );
  }
  console.log("---------------------------\n");
}

async function login(atm: Atm): Promise<boolean> {
  for (let attempt = 1; attempt <= MAX_PIN_ATTEMPTS; attempt += 1) {
    const { pin } = await inquirer.prompt<{ pin: string }>([
      {
        name: "pin",
        type: "password",
        mask: "*",
        message: "Enter your 4-digit PIN:",
      },
    ]);

    if (atm.authenticate(pin)) {
      console.log("\nPIN accepted.\n");
      return true;
    }

    console.log(`Incorrect PIN. ${MAX_PIN_ATTEMPTS - attempt} attempt(s) remaining.`);
  }

  console.log("\nToo many incorrect attempts. Your card has been blocked.\n");
  return false;
}

async function main(): Promise<void> {
  const atm = new Atm({ id: "1001", pin: "1234", balance: 100000 });

  console.log("\n=== Mini ATM ===");
  console.log("Demo account PIN: 1234\n");

  if (!(await login(atm))) {
    return;
  }

  let running = true;

  while (running) {
    const { operation } = await inquirer.prompt<{ operation: string }>([
      {
        name: "operation",
        type: "list",
        message: "Please select an option:",
        loop: false,
        choices: [
          "Withdraw",
          "Fast Cash",
          "Deposit",
          "Check Balance",
          "Transaction History",
          "Exit",
        ],
      },
    ]);

    try {
      switch (operation) {
        case "Withdraw": {
          const { amount } = await inquirer.prompt<{ amount: number }>([
            {
              name: "amount",
              type: "number",
              message: "Enter the amount to withdraw:",
              validate: (input: unknown) =>
                Number.isFinite(input) && (input as number) > 0
                  ? true
                  : "Enter an amount greater than zero.",
            },
          ]);
          const transaction = atm.withdraw(amount);
          console.log(`\nWithdrew ${formatMoney(transaction.amount)}.`);
          console.log(`Remaining balance: ${formatMoney(transaction.balanceAfter)}\n`);
          break;
        }
        case "Fast Cash": {
          const { amount } = await inquirer.prompt<{ amount: FastCashAmount }>([
            {
              name: "amount",
              type: "list",
              message: "Select a fast-cash amount:",
              loop: false,
              choices: FAST_CASH_OPTIONS.map((value) => ({
                name: formatMoney(value),
                value,
              })),
            },
          ]);
          const transaction = atm.fastCash(amount);
          console.log(`\nWithdrew ${formatMoney(transaction.amount)}.`);
          console.log(`Remaining balance: ${formatMoney(transaction.balanceAfter)}\n`);
          break;
        }
        case "Deposit": {
          const { amount } = await inquirer.prompt<{ amount: number }>([
            {
              name: "amount",
              type: "number",
              message: "Enter the amount to deposit:",
              validate: (input: unknown) =>
                Number.isFinite(input) && (input as number) > 0
                  ? true
                  : "Enter an amount greater than zero.",
            },
          ]);
          const transaction = atm.deposit(amount);
          console.log(`\nDeposited ${formatMoney(transaction.amount)}.`);
          console.log(`New balance: ${formatMoney(transaction.balanceAfter)}\n`);
          break;
        }
        case "Check Balance":
          console.log(`\nYour balance is ${formatMoney(atm.checkBalance())}.\n`);
          break;
        case "Transaction History":
          printHistory(atm.history());
          break;
        case "Exit":
          console.log("\nThank you for banking with us. Goodbye!\n");
          running = false;
          break;
        default:
          console.log("\nUnknown option.\n");
      }
    } catch (error) {
      if (error instanceof AtmError) {
        console.error(`\n${error.message}\n`);
      } else {
        throw error;
      }
    }
  }
}

main().catch((error: unknown) => {
  if (error instanceof Error && error.name === "ExitPromptError") {
    console.log("\nGoodbye!\n");
    process.exit(0);
  }
  console.error("Unexpected error:", error);
  process.exit(1);
});
