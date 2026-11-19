import { mkdtemp, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  MAX_TITLE_LENGTH,
  TodoError,
  TodoStore,
  normalizeTitle,
  type TodoStoreOptions,
} from "../src/todo.js";

let directory: string;

beforeEach(async () => {
  directory = await mkdtemp(path.join(os.tmpdir(), "aui-todo-"));
});

afterEach(async () => {
  await rm(directory, { recursive: true, force: true });
});

function createStore(filePath?: string): {
  store: TodoStore;
  setNow: (value: Date) => void;
} {
  let current = new Date("2026-01-01T00:00:00.000Z");
  let counter = 0;

  const options: TodoStoreOptions = {
    now: () => current,
    idFactory: () => `id-${(counter += 1)}`,
    ...(filePath === undefined ? {} : { filePath }),
  };

  return {
    store: new TodoStore(options),
    setNow: (value: Date) => {
      current = value;
    },
  };
}

describe("normalizeTitle", () => {
  it("trims and accepts valid titles", () => {
    expect(normalizeTitle("  Ship it  ")).toBe("Ship it");
  });

  it("rejects empty and oversized titles", () => {
    expect(() => normalizeTitle("   ")).toThrow(TodoError);
    expect(() => normalizeTitle("x".repeat(MAX_TITLE_LENGTH + 1))).toThrow(TodoError);
  });
});

describe("TodoStore CRUD", () => {
  it("adds tasks with ids and timestamps", () => {
    const { store } = createStore();
    const todo = store.add("  Write tests ");

    expect(todo.id).toBe("id-1");
    expect(todo.title).toBe("Write tests");
    expect(todo.completed).toBe(false);
    expect(todo.createdAt).toBe("2026-01-01T00:00:00.000Z");
    expect(todo.updatedAt).toBe(todo.createdAt);
    expect(store.list()).toHaveLength(1);
  });

  it("updates titles and timestamps", () => {
    const { store, setNow } = createStore();
    const todo = store.add("Old");
    setNow(new Date("2026-01-02T00:00:00.000Z"));

    const updated = store.update(todo.id, "New");
    expect(updated.title).toBe("New");
    expect(updated.updatedAt).toBe("2026-01-02T00:00:00.000Z");
    expect(updated.createdAt).toBe("2026-01-01T00:00:00.000Z");
  });

  it("toggles completion", () => {
    const { store } = createStore();
    const todo = store.add("Toggle me");

    expect(store.toggle(todo.id).completed).toBe(true);
    expect(store.toggle(todo.id).completed).toBe(false);
  });

  it("removes tasks", () => {
    const { store } = createStore();
    const todo = store.add("Remove me");

    expect(store.remove(todo.id)).toBe(true);
    expect(store.remove(todo.id)).toBe(false);
    expect(store.list()).toHaveLength(0);
  });

  it("clears completed tasks only", () => {
    const { store } = createStore();
    const first = store.add("One");
    store.add("Two");
    store.toggle(first.id);

    expect(store.clearCompleted()).toBe(1);
    expect(store.list().map((todo) => todo.title)).toEqual(["Two"]);
  });

  it("clears all tasks", () => {
    const { store } = createStore();
    store.add("One");
    store.add("Two");

    expect(store.clear()).toBe(2);
    expect(store.list()).toHaveLength(0);
  });

  it("throws for unknown ids", () => {
    const { store } = createStore();
    expect(() => store.get("missing")).toThrow(TodoError);
    expect(() => store.update("missing", "x")).toThrow(TodoError);
    expect(() => store.toggle("missing")).toThrow(TodoError);
  });

  it("returns a copy of the list", () => {
    const { store } = createStore();
    store.add("One");
    const copy = store.list() as unknown as Array<unknown>;
    copy.push({});
    expect(store.list()).toHaveLength(1);
  });
});

describe("TodoStore persistence", () => {
  it("saves and reloads tasks", async () => {
    const filePath = path.join(directory, "nested", "todos.json");
    const { store } = createStore(filePath);
    store.add("Persisted task");
    await store.save();

    const reloaded = createStore(filePath).store;
    await reloaded.load();

    expect(reloaded.list()).toHaveLength(1);
    expect(reloaded.list()[0]?.title).toBe("Persisted task");
  });

  it("starts empty when the file does not exist", async () => {
    const { store } = createStore(path.join(directory, "missing.json"));
    await store.load();
    expect(store.list()).toHaveLength(0);
  });

  it("throws on malformed JSON", async () => {
    const filePath = path.join(directory, "broken.json");
    await writeFile(filePath, "{ not json", "utf8");

    const { store } = createStore(filePath);
    await expect(store.load()).rejects.toThrow(TodoError);
  });

  it("ignores entries with an invalid shape", async () => {
    const filePath = path.join(directory, "mixed.json");
    await writeFile(
      filePath,
      JSON.stringify({
        version: 1,
        todos: [
          { id: "ok", title: "Valid", completed: false, createdAt: "x", updatedAt: "x" },
          { nope: true },
        ],
      }),
      "utf8",
    );

    const { store } = createStore(filePath);
    await store.load();
    expect(store.list()).toHaveLength(1);
  });

  it("does nothing when no file path is configured", async () => {
    const { store } = createStore();
    store.add("Memory only");
    await expect(store.save()).resolves.toBeUndefined();
    await expect(store.load()).resolves.toBeUndefined();
    expect(store.storagePath).toBeUndefined();
  });
});
