import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { Todo, TodoInput, TodoUpdate } from "./types.js";
import { v4 as uuidv4 } from "uuid";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, "..", "data");
const DATA_FILE = path.join(DATA_DIR, "todos.json");

async function ensureStore(): Promise<Todo[]> {
  await mkdir(DATA_DIR, { recursive: true });
  try {
    const raw = await readFile(DATA_FILE, "utf-8");
    return JSON.parse(raw) as Todo[];
  } catch {
    await writeFile(DATA_FILE, "[]", "utf-8");
    return [];
  }
}

async function persist(todos: Todo[]): Promise<void> {
  await writeFile(DATA_FILE, JSON.stringify(todos, null, 2), "utf-8");
}

export async function listTodos(): Promise<Todo[]> {
  const todos = await ensureStore();
  return todos.sort((a, b) => b.createdAt - a.createdAt);
}

export async function createTodo(input: TodoInput): Promise<Todo> {
  const todos = await ensureStore();
  const todo: Todo = {
    id: uuidv4(),
    title: input.title.trim(),
    completed: false,
    priority: input.priority,
    dueDate: input.dueDate,
    createdAt: Date.now(),
  };
  todos.unshift(todo);
  await persist(todos);
  return todo;
}

export async function updateTodo(
  id: string,
  updates: TodoUpdate,
): Promise<Todo | null> {
  const todos = await ensureStore();
  const index = todos.findIndex((t) => t.id === id);
  if (index === -1) return null;

  const current = todos[index];
  const title =
    updates.title !== undefined ? updates.title.trim() : current.title;
  if (!title) return null;

  const updated: Todo = {
    ...current,
    ...updates,
    title,
  };
  todos[index] = updated;
  await persist(todos);
  return updated;
}

export async function deleteTodo(id: string): Promise<boolean> {
  const todos = await ensureStore();
  const next = todos.filter((t) => t.id !== id);
  if (next.length === todos.length) return false;
  await persist(next);
  return true;
}

export async function clearCompleted(): Promise<number> {
  const todos = await ensureStore();
  const next = todos.filter((t) => !t.completed);
  const removed = todos.length - next.length;
  await persist(next);
  return removed;
}
