#!/usr/bin/env node
import inquirer from "inquirer";
import { CURRENCIES, convert, formatAmount, formatRate, type Currency } from "./converter.js";

async function chooseCurrency(message: string): Promise<Currency> {
  const { currency } = await inquirer.prompt<{ currency: Currency }>([
    {
      name: "currency",
      type: "list",
      message,
      loop: false,
      choices: CURRENCIES.map((code) => ({ name: code, value: code })),
    },
  ]);

  return currency;
}

async function main(): Promise<void> {
  console.log("\n=== Currency Converter ===");
  console.log("Convert between USD, EUR, GBP, INR and PKR.\n");

  let again = true;

  while (again) {
    const from = await chooseCurrency("Convert from:");
    const to = await chooseCurrency("Convert to:");

    const { amount } = await inquirer.prompt<{ amount: number }>([
      {
        name: "amount",
        type: "number",
        message: "Enter the amount:",
        validate: (input: unknown) =>
          Number.isFinite(input) && (input as number) >= 0
            ? true
            : "Please enter a valid, non-negative number.",
      },
    ]);

    const result = convert(amount, from, to);

    console.log(`\n${formatAmount(amount, from)} = ${formatAmount(result, to)}`);
    console.log(`Rate: ${formatRate(from, to)}\n`);

    const { repeat } = await inquirer.prompt<{ repeat: boolean }>([
      { name: "repeat", type: "confirm", message: "Convert another amount?", default: true },
    ]);
    again = repeat;
  }

  console.log("\nThanks for using Currency Converter. Goodbye!\n");
}

main().catch((error: unknown) => {
  if (error instanceof Error && error.name === "ExitPromptError") {
    console.log("\nGoodbye!\n");
    process.exit(0);
  }
  console.error("Unexpected error:", error);
  process.exit(1);
});
