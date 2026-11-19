#!/usr/bin/env node
import inquirer from "inquirer";
import { Campus, CampusError } from "./campus.js";

async function main(): Promise<void> {
  const campus = new Campus();

  console.log("\n=== OOP Campus ===");
  console.log("A small object-oriented campus simulation.\n");

  let running = true;

  while (running) {
    const { action } = await inquirer.prompt<{ action: string }>([
      {
        name: "action",
        type: "list",
        message: "Whom would you like to interact with?",
        loop: false,
        choices: ["Staff", "A student", "List students", "Exit"],
      },
    ]);

    try {
      switch (action) {
        case "Staff":
          console.log(
            "\nYou approach the staff room. The staff are happy to answer any question you have.\n",
          );
          break;
        case "A student": {
          const { name } = await inquirer.prompt<{ name: string }>([
            {
              name: "name",
              type: "input",
              message: "Enter the student's name:",
              validate: (input: unknown) =>
                typeof input === "string" && input.trim().length >= 2
                  ? true
                  : "Enter a name with at least 2 characters.",
            },
          ]);

          const existing = campus.findStudent(name);

          if (existing !== undefined) {
            console.log(`\nHello, I am ${existing.name}. Nice to see you again!\n`);
          } else {
            const student = campus.addStudent(name);
            console.log(`\nHello, I am ${student.name}. Nice to meet you!\n`);
            console.log(`New student added. Campus size: ${campus.size}.\n`);
          }
          break;
        }
        case "List students": {
          const students = campus.list();

          if (students.length === 0) {
            console.log("\nNo students on campus yet.\n");
            break;
          }

          console.log(`\n--- Students (${students.length}) ---`);
          students.forEach((student, index) => {
            console.log(`${index + 1}. ${student.name}`);
          });
          console.log("----------------------\n");
          break;
        }
        case "Exit":
          console.log("\nExiting the campus. Goodbye!\n");
          running = false;
          break;
        default:
          console.log("\nUnknown option.\n");
      }
    } catch (error) {
      if (error instanceof CampusError) {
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
