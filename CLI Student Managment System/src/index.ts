#!/usr/bin/env node
import inquirer from "inquirer";
import {
  COURSES,
  COURSE_NAMES,
  PAYMENT_METHODS,
  StudentError,
  StudentManager,
  type CourseName,
  type PaymentMethod,
  type Student,
} from "./student.js";

function formatRupees(value: number): string {
  return `Rs. ${value.toLocaleString("en-US")}`;
}

function printStudent(student: Student): void {
  console.log(`\nID:        ${student.id}`);
  console.log(`Name:      ${student.name}`);
  console.log(`Course:    ${student.course}`);
  console.log(`Total fee: ${formatRupees(student.totalFee)}`);
  console.log(`Paid:      ${formatRupees(student.paid)}`);
  console.log(`Balance:   ${formatRupees(student.totalFee - student.paid)}`);
  console.log(`Enrolled:  ${student.createdAt}\n`);
}

async function main(): Promise<void> {
  const manager = new StudentManager();

  console.log("\n=== Student Management System ===");
  console.log("Enroll students, collect fees, and track balances.\n");

  let running = true;

  while (running) {
    const { action } = await inquirer.prompt<{ action: string }>([
      {
        name: "action",
        type: "list",
        message: "Choose an action:",
        loop: false,
        choices: ["Enroll a student", "Pay fees", "View student", "List students", "Exit"],
      },
    ]);

    try {
      switch (action) {
        case "Enroll a student": {
          const answers = await inquirer.prompt<{ name: string; course: CourseName }>([
            {
              name: "name",
              type: "input",
              message: "Student name:",
              validate: (input: unknown) =>
                typeof input === "string" && input.trim().length >= 2
                  ? true
                  : "Enter a name with at least 2 characters.",
            },
            {
              name: "course",
              type: "list",
              message: "Select a course:",
              loop: false,
              choices: COURSE_NAMES.map((course) => ({
                name: `${course} (${formatRupees(COURSES[course])})`,
                value: course,
              })),
            },
          ]);

          const student = manager.enroll({ name: answers.name, course: answers.course });
          console.log("\nStudent enrolled successfully.");
          printStudent(student);
          break;
        }
        case "Pay fees": {
          const { id } = await inquirer.prompt<{ id: string }>([
            {
              name: "id",
              type: "input",
              message: "Enter the student ID:",
            },
          ]);

          const student = manager.getStudent(id.trim());

          if (student === undefined) {
            console.log(`\nNo student found with ID ${id.trim()}.\n`);
            break;
          }

          printStudent(student);

          const outstanding = student.totalFee - student.paid;

          if (outstanding === 0) {
            console.log("This student has already paid the full fee.\n");
            break;
          }

          const { method } = await inquirer.prompt<{ method: PaymentMethod }>([
            {
              name: "method",
              type: "list",
              message: "Payment method:",
              loop: false,
              choices: [...PAYMENT_METHODS],
            },
          ]);

          const { amount } = await inquirer.prompt<{ amount: number }>([
            {
              name: "amount",
              type: "number",
              message: `Amount due: ${formatRupees(outstanding)}. Enter the exact amount:`,
              default: outstanding,
              validate: (input: unknown) =>
                Number.isFinite(input) && (input as number) > 0 ? true : "Enter a positive amount.",
            },
          ]);

          const result = manager.payFees(student.id, amount, method);

          console.log("\nPayment received.");
          console.log(`Student: ${result.student.name} (${result.student.id})`);
          console.log(`Amount:  ${formatRupees(result.student.totalFee)}`);
          console.log(`Method:  ${result.method}`);
          console.log(`Status:  Paid in full\n`);
          break;
        }
        case "View student": {
          const { id } = await inquirer.prompt<{ id: string }>([
            {
              name: "id",
              type: "input",
              message: "Enter the student ID:",
            },
          ]);

          const student = manager.getStudent(id.trim());

          if (student === undefined) {
            console.log(`\nNo student found with ID ${id.trim()}.\n`);
          } else {
            printStudent(student);
          }
          break;
        }
        case "List students": {
          const students = manager.list();

          if (students.length === 0) {
            console.log("\nNo students enrolled yet.\n");
            break;
          }

          console.log(`\n--- Enrolled students (${students.length}) ---`);
          for (const student of students) {
            console.log(
              `${student.id} | ${student.name} | ${student.course} | paid ${formatRupees(
                student.paid,
              )} of ${formatRupees(student.totalFee)}`,
            );
          }
          console.log("----------------------------------\n");
          break;
        }
        case "Exit":
          console.log("\nGoodbye!\n");
          running = false;
          break;
        default:
          console.log("\nUnknown option.\n");
      }
    } catch (error) {
      if (error instanceof StudentError) {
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
