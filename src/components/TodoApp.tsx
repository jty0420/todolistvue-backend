"use client";

import { useMemo, useState } from "react";
import { useTheme } from "@/hooks/useTheme";
import { useTodos } from "@/hooks/useTodos";
import type { Filter } from "@/types/todo";
import { FilterBar } from "./FilterBar";
import { ThemeToggle } from "./ThemeToggle";
import { TodoForm } from "./TodoForm";
import { TodoList } from "./TodoList";

export function TodoApp() {
  const [filter, setFilter] = useState<Filter>("all");
  const { theme, toggleTheme, mounted } = useTheme();
  const {
    todos,
    hydrated,
    apiOnline,
    error,
    addTodo,
    toggleTodo,
    updateTodo,
    deleteTodo,
    clearCompleted,
    stats,
  } = useTodos();

  const counts = useMemo(
    () => ({
      all: stats.total,
      active: stats.active,
      completed: stats.completed,
    }),
    [stats],
  );

  if (!hydrated || !mounted) {
    return (
      <div className="mx-auto w-full max-w-xl px-4 py-16">
        <div className="h-8 w-48 animate-pulse rounded-lg bg-zinc-200 dark:bg-zinc-800" />
        <div className="mt-8 h-12 animate-pulse rounded-xl bg-zinc-200 dark:bg-zinc-800" />
        <div className="mt-4 space-y-2">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-16 animate-pulse rounded-xl bg-zinc-200 dark:bg-zinc-800"
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-xl px-4 py-10 sm:py-16">
      <header className="mb-8 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-3xl">
            待办清单
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            {stats.active > 0
              ? `${stats.active} 项待完成`
              : stats.total > 0
                ? "全部完成，干得漂亮"
                : "管理你的日常任务"}
          </p>
        </div>
        <ThemeToggle theme={theme} onToggle={toggleTheme} />
      </header>

      {error && (
        <div
          role="alert"
          className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-200"
        >
          {error}
        </div>
      )}

      <section className="space-y-6">
        <TodoForm onAdd={addTodo} disabled={!apiOnline} />
        <FilterBar
          filter={filter}
          onFilterChange={setFilter}
          counts={counts}
        />
        <TodoList
          todos={todos}
          filter={filter}
          onToggle={toggleTodo}
          onUpdate={updateTodo}
          onDelete={deleteTodo}
        />
        {stats.completed > 0 && (
          <div className="flex justify-center pt-2">
            <button
              type="button"
              onClick={clearCompleted}
              className="text-sm text-zinc-500 transition hover:text-rose-600 dark:text-zinc-400 dark:hover:text-rose-400"
            >
              清除 {stats.completed} 项已完成
            </button>
          </div>
        )}
      </section>

      <footer className="mt-12 text-center text-xs text-zinc-400 dark:text-zinc-600">
        <span
          className={`mr-2 inline-block h-1.5 w-1.5 rounded-full ${
            apiOnline ? "bg-emerald-500" : "bg-rose-500"
          }`}
        />
        {apiOnline ? "已连接后端 API" : "后端未连接"} · 双击任务可编辑
      </footer>
    </div>
  );
}
