#!/usr/bin/env node
import inquirer from "inquirer";
import { Bank, BankAccount, BankError, Customer, formatMoney, type Transaction } from "./bank.js";

function printHistory(transactions: readonly Transaction[]): void {
  if (transactions.length === 0) {
    console.log("\nNo transactions yet.\n");
    return;
  }

  console.log("\n--- Transaction history ---");
  for (const transaction of transactions) {
    const sign = transaction.type === "deposit" ? "+" : "-";
    const fee = transaction.fee > 0 ? ` (fee ${formatMoney(transaction.fee)})` : "";
    console.log(
      `${transaction.at}  ${sign}${formatMoney(transaction.amount)}${fee}  balance: ${formatMoney(
        transaction.balanceAfter,
      )}`,
    );
  }
  console.log("---------------------------\n");
}

function seedBank(): Bank {
  const bank = new Bank();

  const first = new BankAccount(1001, 500);
  const second = new BankAccount(1002, 1000);
  const third = new BankAccount(1003, 2000);

  bank.addCustomer(
    new Customer({
      id: "C-1001",
      firstName: "Ausaf",
      lastName: "Khan",
      age: 35,
      mobileNumber: "+923162223334",
      account: first,
    }),
  );

  bank.addCustomer(
    new Customer({
      id: "C-1002",
      firstName: "Afaq",
      lastName: "Khan",
      age: 24,
      mobileNumber: "+923332223334",
      account: second,
    }),
  );

  bank.addCustomer(
    new Customer({
      id: "C-1003",
      firstName: "Ayesha",
      lastName: "Khan",
      age: 35,
      mobileNumber: "+923412223334",
      account: third,
    }),
  );

  return bank;
}

async function main(): Promise<void> {
  const bank = seedBank();

  console.log("\n=== OOP My Bank ===");
  console.log("Demo accounts: 1001 ($500), 1002 ($1000), 1003 ($2000).\n");

  let running = true;

  while (running) {
    const { accountNumber } = await inquirer.prompt<{ accountNumber: number }>([
      {
        name: "accountNumber",
        type: "number",
        message: "Enter your account number:",
        validate: (input: unknown) =>
          Number.isInteger(input) && (input as number) > 0 ? true : "Enter a valid account number.",
      },
    ]);

    const customer = bank.findCustomerByAccount(accountNumber);

    if (customer === undefined) {
      console.log("\nInvalid account number. Please try again.\n");
      continue;
    }

    console.log(`\nWelcome, ${customer.fullName}!`);
    console.log(`Current balance: ${formatMoney(customer.account.balance)}\n`);

    let session = true;

    while (session) {
      const { operation } = await inquirer.prompt<{ operation: string }>([
        {
          name: "operation",
          type: "list",
          message: "Select an operation:",
          loop: false,
          choices: [
            "Deposit",
            "Withdraw",
            "Check Balance",
            "Transaction History",
            "Switch Account",
            "Exit",
          ],
        },
      ]);

      try {
        switch (operation) {
          case "Deposit": {
            const { amount } = await inquirer.prompt<{ amount: number }>([
              {
                name: "amount",
                type: "number",
                message: "Enter the amount to deposit:",
                validate: (input: unknown) =>
                  Number.isFinite(input) && (input as number) > 0
                    ? true
                    : "Enter a positive amount.",
              },
            ]);

            const transaction = customer.account.deposit(amount);
            console.log(
              `\nDeposited ${formatMoney(transaction.amount)}${
                transaction.fee > 0 ? ` (service fee ${formatMoney(transaction.fee)})` : ""
              }.`,
            );
            console.log(`New balance: ${formatMoney(transaction.balanceAfter)}\n`);
            break;
          }
          case "Withdraw": {
            const { amount } = await inquirer.prompt<{ amount: number }>([
              {
                name: "amount",
                type: "number",
                message: "Enter the amount to withdraw:",
                validate: (input: unknown) =>
                  Number.isFinite(input) && (input as number) > 0
                    ? true
                    : "Enter a positive amount.",
              },
            ]);

            const transaction = customer.account.withdraw(amount);
            console.log(`\nWithdrew ${formatMoney(transaction.amount)}.`);
            console.log(`Remaining balance: ${formatMoney(transaction.balanceAfter)}\n`);
            break;
          }
          case "Check Balance":
            console.log(`\nCurrent balance: ${formatMoney(customer.account.checkBalance())}\n`);
            break;
          case "Transaction History":
            printHistory(customer.account.history());
            break;
          case "Switch Account":
            session = false;
            break;
          case "Exit":
            console.log("\nThank you for using OOP My Bank. Goodbye!\n");
            running = false;
            session = false;
            break;
          default:
            console.log("\nUnknown option.\n");
        }
      } catch (error) {
        if (error instanceof BankError) {
          console.error(`\n${error.message}\n`);
        } else {
          throw error;
        }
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
