#!/usr/bin/env node
import inquirer from "inquirer";
import { analyzeText, formatReadingTime } from "./word-counter.js";

async function main(): Promise<void> {
  console.log("\n=== Word Counter ===");
  console.log("Analyse any text: words, characters, sentences and reading time.\n");

  let again = true;

  while (again) {
    const { sentence } = await inquirer.prompt<{ sentence: string }>([
      {
        name: "sentence",
        type: "input",
        message: "Enter the text you want to analyse:",
        validate: (input: unknown) => {
          if (typeof input !== "string" || input.trim() === "") {
            return "Please enter some text.";
          }
          return true;
        },
      },
    ]);

    const stats = analyzeText(sentence);

    console.log("\n--- Text report ---");
    console.log(`Words:                ${stats.words}`);
    console.log(`Characters:           ${stats.characters}`);
    console.log(`Characters (no space):${String(stats.charactersNoSpaces).padStart(2, " ")}`);
    console.log(`Sentences:            ${stats.sentences}`);
    console.log(`Lines:                ${stats.lines}`);
    console.log(`Reading time:         ${formatReadingTime(stats.readingTimeSeconds)}`);
    console.log("-------------------\n");

    const { repeat } = await inquirer.prompt<{ repeat: boolean }>([
      { name: "repeat", type: "confirm", message: "Analyse another text?", default: true },
    ]);
    again = repeat;
  }

  console.log("\nThanks for using Word Counter. Goodbye!\n");
}

main().catch((error: unknown) => {
  if (error instanceof Error && error.name === "ExitPromptError") {
    console.log("\nGoodbye!\n");
    process.exit(0);
  }
  console.error("Unexpected error:", error);
  process.exit(1);
});
