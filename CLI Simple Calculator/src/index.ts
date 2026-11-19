#!/usr/bin/env node
import inquirer from "inquirer";
import {
  OPERATORS,
  calculate,
  describeCalculation,
  formatNumber,
  type Operator,
} from "./calculator.js";

const OPERATOR_LABELS: Record<Operator, string> = {
  add: "Addition (+)",
  subtract: "Subtraction (-)",
  multiply: "Multiplication (×)",
  divide: "Division (÷)",
  modulo: "Modulo (%)",
};

async function askNumber(message: string): Promise<number> {
  const { value } = await inquirer.prompt<{ value: number }>([
    {
      name: "value",
      type: "number",
      message,
      validate: (input: unknown) =>
        Number.isFinite(input) ? true : "Please enter a valid number.",
    },
  ]);

  return value;
}

async function main(): Promise<void> {
  console.log("\n=== Simple Calculator ===");
  console.log("A production-grade CLI calculator.\n");

  let again = true;

  while (again) {
    const first = await askNumber("Enter the first number:");
    const second = await askNumber("Enter the second number:");

    const { operator } = await inquirer.prompt<{ operator: Operator }>([
      {
        name: "operator",
        type: "list",
        message: "Select an operator:",
        loop: false,
        choices: OPERATORS.map((op) => ({ name: OPERATOR_LABELS[op], value: op })),
      },
    ]);

    try {
      const result = calculate(first, second, operator);
      console.log(`\n${describeCalculation(first, second, operator)} = ${formatNumber(result)}\n`);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.error(`\nCalculation error: ${message}\n`);
    }

    const { repeat } = await inquirer.prompt<{ repeat: boolean }>([
      {
        name: "repeat",
        type: "confirm",
        message: "Perform another calculation?",
        default: true,
      },
    ]);
    again = repeat;
  }

  console.log("\nThanks for using Simple Calculator. Goodbye!\n");
}

main().catch((error: unknown) => {
  if (error instanceof Error && error.name === "ExitPromptError") {
    console.log("\nGoodbye!\n");
    process.exit(0);
  }
  console.error("Unexpected error:", error);
  process.exit(1);
});
