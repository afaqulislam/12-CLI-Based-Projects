#!/usr/bin/env node
import os from "node:os";
import path from "node:path";
import inquirer from "inquirer";
import { TodoError, TodoStore, type Todo } from "./todo.js";

function defaultStoragePath(): string {
  const override = process.env["TODO_LIST_CLI_AUI_FILE"];

  if (override !== undefined && override.trim() !== "") {
    return override;
  }

  return path.join(os.homedir(), ".todo-list-cli-aui", "todos.json");
}

function printTasks(todos: readonly Todo[]): void {
  if (todos.length === 0) {
    console.log("\nNo tasks yet. Add one to get started.\n");
    return;
  }

  console.log(`\n--- Tasks (${todos.length}) ---`);
  todos.forEach((todo, index) => {
    console.log(`${index + 1}. ${todo.completed ? "[x]" : "[ ]"} ${todo.title}`);
  });
  console.log("--------------------\n");
}

async function selectTask(message: string, todos: readonly Todo[]): Promise<string | undefined> {
  if (todos.length === 0) {
    console.log("\nNo tasks available for that operation.\n");
    return undefined;
  }

  const { id } = await inquirer.prompt<{ id: string }>([
    {
      name: "id",
      type: "list",
      message,
      loop: false,
      choices: todos.map((todo) => ({
        name: `${todo.completed ? "[x]" : "[ ]"} ${todo.title}`,
        value: todo.id,
      })),
    },
  ]);

  return id;
}

async function main(): Promise<void> {
  const store = new TodoStore({ filePath: defaultStoragePath() });

  console.log("\n=== ToDo List ===");
  console.log(`Storage: ${store.storagePath ?? "in memory"}\n`);

  try {
    await store.load();
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exit(1);
  }

  const persist = async (): Promise<void> => {
    try {
      await store.save();
    } catch (error) {
      console.error(
        `Could not save tasks: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  };

  let running = true;

  while (running) {
    const { action } = await inquirer.prompt<{ action: string }>([
      {
        name: "action",
        type: "list",
        message: "Select an operation:",
        loop: false,
        choices: [
          "Add",
          "Update",
          "Delete",
          "Toggle Complete",
          "View",
          "Clear Completed",
          "Clear All",
          "Exit",
        ],
      },
    ]);

    try {
      switch (action) {
        case "Add": {
          const { title } = await inquirer.prompt<{ title: string }>([
            {
              name: "title",
              type: "input",
              message: "Add an item to the list:",
              validate: (input: unknown) =>
                typeof input === "string" && input.trim() !== ""
                  ? true
                  : "Please enter a non-empty item.",
            },
          ]);
          const todo = store.add(title);
          console.log(`\nAdded: ${todo.title}`);
          await persist();
          printTasks(store.list());
          break;
        }
        case "Update": {
          const id = await selectTask("Select the task to update:", store.list());
          if (id === undefined) break;

          const { title } = await inquirer.prompt<{ title: string }>([
            {
              name: "title",
              type: "input",
              message: "Enter the new title:",
              validate: (input: unknown) =>
                typeof input === "string" && input.trim() !== ""
                  ? true
                  : "Please enter a non-empty item.",
            },
          ]);

          const todo = store.update(id, title);
          console.log(`\nUpdated: ${todo.title}`);
          await persist();
          printTasks(store.list());
          break;
        }
        case "Delete": {
          const id = await selectTask("Select the task to delete:", store.list());
          if (id === undefined) break;

          store.remove(id);
          console.log("\nTask deleted.");
          await persist();
          printTasks(store.list());
          break;
        }
        case "Toggle Complete": {
          const id = await selectTask("Select the task to toggle:", store.list());
          if (id === undefined) break;

          const todo = store.toggle(id);
          console.log(`\n${todo.completed ? "Completed" : "Reopened"}: ${todo.title}`);
          await persist();
          printTasks(store.list());
          break;
        }
        case "View":
          printTasks(store.list());
          break;
        case "Clear Completed": {
          const removed = store.clearCompleted();
          console.log(`\nRemoved ${removed} completed task(s).`);
          await persist();
          printTasks(store.list());
          break;
        }
        case "Clear All": {
          const { confirm } = await inquirer.prompt<{ confirm: boolean }>([
            {
              name: "confirm",
              type: "confirm",
              message: "Delete all tasks? This cannot be undone.",
              default: false,
            },
          ]);

          if (confirm) {
            const removed = store.clear();
            console.log(`\nRemoved ${removed} task(s).`);
            await persist();
          }

          printTasks(store.list());
          break;
        }
        case "Exit":
          console.log("\nYour tasks are saved. Goodbye!\n");
          running = false;
          break;
        default:
          console.log("\nUnknown option.\n");
      }
    } catch (error) {
      if (error instanceof TodoError) {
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
