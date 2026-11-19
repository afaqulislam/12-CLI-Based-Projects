import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";

export interface Todo {
  readonly id: string;
  title: string;
  completed: boolean;
  readonly createdAt: string;
  updatedAt: string;
}

export interface TodoStoreOptions {
  filePath?: string;
  now?: () => Date;
  idFactory?: () => string;
}

export class TodoError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "TodoError";
  }
}

export const MAX_TITLE_LENGTH = 200;

interface PersistedTodoFile {
  version: 1;
  todos: Todo[];
}

function isTodo(value: unknown): value is Todo {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;

  return (
    typeof candidate.id === "string" &&
    typeof candidate.title === "string" &&
    typeof candidate.completed === "boolean" &&
    typeof candidate.createdAt === "string" &&
    typeof candidate.updatedAt === "string"
  );
}

export function normalizeTitle(title: string): string {
  if (typeof title !== "string") {
    throw new TodoError("Task title must be text.");
  }

  const trimmed = title.trim();

  if (trimmed === "") {
    throw new TodoError("Task title cannot be empty.");
  }

  if (trimmed.length > MAX_TITLE_LENGTH) {
    throw new TodoError(`Task title cannot exceed ${MAX_TITLE_LENGTH} characters.`);
  }

  return trimmed;
}

export class TodoStore {
  private todos: Todo[] = [];
  private readonly filePath: string | undefined;
  private readonly now: () => Date;
  private readonly idFactory: () => string;

  constructor(options: TodoStoreOptions = {}) {
    this.filePath = options.filePath;
    this.now = options.now ?? (() => new Date());
    this.idFactory = options.idFactory ?? randomUUID;
  }

  get storagePath(): string | undefined {
    return this.filePath;
  }

  async load(): Promise<void> {
    if (this.filePath === undefined) {
      this.todos = [];
      return;
    }

    let raw: string;

    try {
      raw = await readFile(this.filePath, "utf8");
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") {
        this.todos = [];
        return;
      }
      throw error;
    }

    let parsed: unknown;

    try {
      parsed = JSON.parse(raw);
    } catch {
      throw new TodoError(`The task file at ${this.filePath} is not valid JSON.`);
    }

    const data = parsed as Partial<PersistedTodoFile>;

    if (typeof parsed !== "object" || parsed === null || !Array.isArray(data.todos)) {
      throw new TodoError(`The task file at ${this.filePath} has an unexpected format.`);
    }

    this.todos = data.todos.filter(isTodo);
  }

  async save(): Promise<void> {
    if (this.filePath === undefined) {
      return;
    }

    const directory = path.dirname(this.filePath);
    await mkdir(directory, { recursive: true });

    const payload: PersistedTodoFile = { version: 1, todos: this.todos };
    const temporaryPath = `${this.filePath}.${process.pid}.tmp`;

    await writeFile(temporaryPath, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
    await rename(temporaryPath, this.filePath);
  }

  add(title: string): Todo {
    const normalized = normalizeTitle(title);
    const timestamp = this.now().toISOString();

    const todo: Todo = {
      id: this.idFactory(),
      title: normalized,
      completed: false,
      createdAt: timestamp,
      updatedAt: timestamp,
    };

    this.todos.push(todo);
    return todo;
  }

  get(id: string): Todo {
    const todo = this.todos.find((item) => item.id === id);

    if (todo === undefined) {
      throw new TodoError("Task not found.");
    }

    return todo;
  }

  update(id: string, title: string): Todo {
    const todo = this.get(id);
    todo.title = normalizeTitle(title);
    todo.updatedAt = this.now().toISOString();
    return todo;
  }

  toggle(id: string): Todo {
    const todo = this.get(id);
    todo.completed = !todo.completed;
    todo.updatedAt = this.now().toISOString();
    return todo;
  }

  remove(id: string): boolean {
    const index = this.todos.findIndex((item) => item.id === id);

    if (index === -1) {
      return false;
    }

    this.todos.splice(index, 1);
    return true;
  }

  clearCompleted(): number {
    const before = this.todos.length;
    this.todos = this.todos.filter((todo) => !todo.completed);
    return before - this.todos.length;
  }

  clear(): number {
    const removed = this.todos.length;
    this.todos = [];
    return removed;
  }

  list(): readonly Todo[] {
    return [...this.todos];
  }
}
