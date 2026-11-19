#!/usr/bin/env node
import inquirer from "inquirer";
import { GuessingGame, GameError } from "./game.js";

const MIN = 1;
const MAX = 10;
const MAX_ATTEMPTS = 5;

async function main(): Promise<void> {
  console.log("\n=== Number Guessing Game ===");
  console.log(`Guess a number between ${MIN} and ${MAX}. You have ${MAX_ATTEMPTS} attempts.\n`);

  let playAgain = true;

  while (playAgain) {
    const game = new GuessingGame({ min: MIN, max: MAX, maxAttempts: MAX_ATTEMPTS });
    let solved = false;

    while (!game.isOver) {
      const { guess } = await inquirer.prompt<{ guess: number }>([
        {
          name: "guess",
          type: "number",
          message: `Please guess a number between ${MIN}-${MAX}:`,
          validate: (input: unknown) =>
            Number.isInteger(input) && (input as number) >= MIN && (input as number) <= MAX
              ? true
              : `Enter a whole number between ${MIN} and ${MAX}.`,
        },
      ]);

      try {
        const feedback = game.guess(guess);
        console.log(feedback.message);

        if (feedback.result === "correct") {
          solved = true;
        }
      } catch (error) {
        if (error instanceof GameError) {
          console.log(error.message);
        } else {
          throw error;
        }
      }
    }

    if (!solved) {
      console.log(`\nOut of attempts. The number was ${game.target}.\n`);
    }

    const { again } = await inquirer.prompt<{ again: boolean }>([
      { name: "again", type: "confirm", message: "Play again?", default: true },
    ]);
    playAgain = again;
  }

  console.log("\nThanks for playing. Goodbye!\n");
}

main().catch((error: unknown) => {
  if (error instanceof Error && error.name === "ExitPromptError") {
    console.log("\nGoodbye!\n");
    process.exit(0);
  }
  console.error("Unexpected error:", error);
  process.exit(1);
});
