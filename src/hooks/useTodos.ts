"use client";

import { useCallback, useEffect, useState } from "react";
import {
  checkApiHealth,
  clearCompletedApi,
  createTodo,
  deleteTodoApi,
  fetchTodos,
  updateTodoApi,
} from "@/lib/api";
import type { Todo, TodoInput } from "@/types/todo";

export function useTodos() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [apiOnline, setApiOnline] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    const online = await checkApiHealth();
    setApiOnline(online);
    if (!online) {
      setError("无法连接后端 API，请先启动 todolist-api（端口 4000）");
      setTodos([]);
      return;
    }
    setError(null);
    const data = await fetchTodos();
    setTodos(data);
  }, []);

  useEffect(() => {
    refresh()
      .catch(() => setError("加载待办失败"))
      .finally(() => setHydrated(true));
  }, [refresh]);

  const addTodo = useCallback(
    async (input: TodoInput) => {
      const title = input.title.trim();
      if (!title) return false;
      try {
        const todo = await createTodo({ ...input, title });
        setTodos((prev) => [todo, ...prev]);
        setError(null);
        return true;
      } catch {
        setError("添加失败");
        return false;
      }
    },
    [],
  );

  const toggleTodo = useCallback(async (id: string) => {
    const current = todos.find((t) => t.id === id);
    if (!current) return;
    try {
      const updated = await updateTodoApi(id, {
        completed: !current.completed,
      });
      setTodos((prev) =>
        prev.map((t) => (t.id === id ? updated : t)),
      );
      setError(null);
    } catch {
      setError("更新失败");
    }
  }, [todos]);

  const updateTodo = useCallback(
    async (
      id: string,
      updates: Partial<Pick<Todo, "title" | "priority" | "dueDate">>,
    ) => {
      try {
        const updated = await updateTodoApi(id, updates);
        setTodos((prev) =>
          prev.map((t) => (t.id === id ? updated : t)),
        );
        setError(null);
      } catch {
        setError("保存失败");
      }
    },
    [],
  );

  const deleteTodo = useCallback(async (id: string) => {
    try {
      await deleteTodoApi(id);
      setTodos((prev) => prev.filter((t) => t.id !== id));
      setError(null);
    } catch {
      setError("删除失败");
    }
  }, []);

  const clearCompleted = useCallback(async () => {
    try {
      await clearCompletedApi();
      setTodos((prev) => prev.filter((t) => !t.completed));
      setError(null);
    } catch {
      setError("清除失败");
    }
  }, []);

  return {
    todos,
    hydrated,
    apiOnline,
    error,
    refresh,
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
