#!/usr/bin/env node
import inquirer from "inquirer";
import { MAX_COUNTDOWN_SECONDS, formatClock, startCountdown } from "./countdown.js";

async function main(): Promise<void> {
  console.log("\n=== Countdown Timer ===");
  console.log(`Enter a duration between 1 and ${MAX_COUNTDOWN_SECONDS} seconds.\n`);

  const { seconds } = await inquirer.prompt<{ seconds: number }>([
    {
      name: "seconds",
      type: "number",
      message: "Please enter the amount of seconds:",
      validate: (input: unknown) =>
        Number.isInteger(input) &&
        (input as number) >= 1 &&
        (input as number) <= MAX_COUNTDOWN_SECONDS
          ? true
          : `Enter a whole number between 1 and ${MAX_COUNTDOWN_SECONDS}.`,
    },
  ]);

  console.log("\nStarting countdown...");

  const handle = startCountdown(seconds, {
    onTick: (remaining) => {
      if (remaining > 0) {
        console.log(formatClock(remaining));
      }
    },
  });

  const shutdown = (): void => {
    handle.stop();
    console.log("\nCountdown cancelled. Goodbye!\n");
    process.exit(0);
  };

  process.once("SIGINT", shutdown);

  await handle.finished;
  process.removeListener("SIGINT", shutdown);

  console.log("\nTime's up! Goodbye!\n");
}

main().catch((error: unknown) => {
  if (error instanceof Error && error.name === "ExitPromptError") {
    console.log("\nGoodbye!\n");
    process.exit(0);
  }
  console.error("Unexpected error:", error);
  process.exit(1);
});
