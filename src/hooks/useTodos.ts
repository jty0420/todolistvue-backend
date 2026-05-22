"use client";

import { useCallback, useEffect, useState } from "react";
import { loadFromStorage, saveToStorage } from "@/lib/storage";
import type { Todo, TodoInput } from "@/types/todo";

const STORAGE_KEY = "todolist-todos";

function createTodo(input: TodoInput): Todo {
  return {
    id: crypto.randomUUID(),
    title: input.title.trim(),
    completed: false,
    priority: input.priority,
    dueDate: input.dueDate,
    createdAt: Date.now(),
  };
}

export function useTodos() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setTodos(loadFromStorage<Todo[]>(STORAGE_KEY, []));
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    saveToStorage(STORAGE_KEY, todos);
  }, [todos, hydrated]);

  const addTodo = useCallback((input: TodoInput) => {
    const title = input.title.trim();
    if (!title) return false;
    setTodos((prev) => [createTodo({ ...input, title }), ...prev]);
    return true;
  }, []);

  const toggleTodo = useCallback((id: string) => {
    setTodos((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, completed: !t.completed } : t,
      ),
    );
  }, []);

  const updateTodo = useCallback(
    (id: string, updates: Partial<Pick<Todo, "title" | "priority" | "dueDate">>) => {
      setTodos((prev) =>
        prev.map((t) => {
          if (t.id !== id) return t;
          const title = updates.title?.trim() ?? t.title;
          if (!title) return t;
          return { ...t, ...updates, title };
        }),
      );
    },
    [],
  );

  const deleteTodo = useCallback((id: string) => {
    setTodos((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const clearCompleted = useCallback(() => {
    setTodos((prev) => prev.filter((t) => !t.completed));
  }, []);

  return {
    todos,
    hydrated,
    addTodo,
    toggleTodo,
    updateTodo,
    deleteTodo,
    clearCompleted,
    stats: {
      total: todos.length,
      active: todos.filter((t) => !t.completed).length,
      completed: todos.filter((t) => t.completed).length,
    },
  };
}
