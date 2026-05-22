import { Router } from "express";
import * as store from "../store.js";
import type { Priority, TodoInput, TodoUpdate } from "../types.js";

const router = Router();

const priorities: Priority[] = ["low", "medium", "high"];

function isPriority(value: unknown): value is Priority {
  return typeof value === "string" && priorities.includes(value as Priority);
}

router.get("/", async (_req, res, next) => {
  try {
    const todos = await store.listTodos();
    res.json(todos);
  } catch (err) {
    next(err);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const { title, priority, dueDate } = req.body as Partial<TodoInput>;
    if (typeof title !== "string" || !title.trim()) {
      res.status(400).json({ error: "title is required" });
      return;
    }
    if (!isPriority(priority)) {
      res.status(400).json({ error: "invalid priority" });
      return;
    }
    const todo = await store.createTodo({
      title,
      priority,
      dueDate: typeof dueDate === "string" ? dueDate : null,
    });
    res.status(201).json(todo);
  } catch (err) {
    next(err);
  }
});

router.patch("/:id", async (req, res, next) => {
  try {
    const updates: TodoUpdate = {};
    const { title, completed, priority, dueDate } = req.body;

    if (title !== undefined) {
      if (typeof title !== "string" || !title.trim()) {
        res.status(400).json({ error: "invalid title" });
        return;
      }
      updates.title = title;
    }
    if (completed !== undefined) {
      if (typeof completed !== "boolean") {
        res.status(400).json({ error: "invalid completed" });
        return;
      }
      updates.completed = completed;
    }
    if (priority !== undefined) {
      if (!isPriority(priority)) {
        res.status(400).json({ error: "invalid priority" });
        return;
      }
      updates.priority = priority;
    }
    if (dueDate !== undefined) {
      updates.dueDate =
        dueDate === null || typeof dueDate === "string" ? dueDate : null;
    }

    const todo = await store.updateTodo(req.params.id, updates);
    if (!todo) {
      res.status(404).json({ error: "todo not found" });
      return;
    }
    res.json(todo);
  } catch (err) {
    next(err);
  }
});

router.delete("/completed", async (_req, res, next) => {
  try {
    const removed = await store.clearCompleted();
    res.json({ removed });
  } catch (err) {
    next(err);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const ok = await store.deleteTodo(req.params.id);
    if (!ok) {
      res.status(404).json({ error: "todo not found" });
      return;
    }
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

export default router;
