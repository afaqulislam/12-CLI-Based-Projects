#!/usr/bin/env node
import inquirer from "inquirer";
import { formatScore, getQuestions, gradeQuiz } from "./quiz.js";

async function main(): Promise<void> {
  console.log("\n=== TypeScript Quiz ===");
  console.log("Answer the questions below. Good luck!\n");

  const questions = getQuestions();
  const answers: Record<string, string> = {};

  for (const [index, question] of questions.entries()) {
    const { choice } = await inquirer.prompt<{ choice: string }>([
      {
        name: "choice",
        type: "list",
        message: `Q${index + 1}. ${question.prompt}`,
        loop: false,
        choices: [...question.choices],
      },
    ]);

    answers[question.id] = choice;
  }

  const result = gradeQuiz(questions, answers);

  console.log("\n--- Review ---");
  for (const [index, record] of result.records.entries()) {
    const marker = record.correct ? "✓" : "✗";
    console.log(`${marker} Q${index + 1}: ${record.answer ?? "(no answer)"}`);
    if (!record.correct) {
      console.log(`   Correct answer: ${record.question.answer}`);
    }
  }

  console.log(`\nYour score: ${formatScore(result)}\n`);
  console.log("Thanks for taking the quiz. Goodbye!\n");
}

main().catch((error: unknown) => {
  if (error instanceof Error && error.name === "ExitPromptError") {
    console.log("\nGoodbye!\n");
    process.exit(0);
  }
  console.error("Unexpected error:", error);
  process.exit(1);
});
