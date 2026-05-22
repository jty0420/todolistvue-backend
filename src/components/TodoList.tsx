"use client";

import { filterTodos, sortTodos } from "@/lib/todo-utils";
import type { Filter, Todo } from "@/types/todo";
import { TodoItem } from "./TodoItem";

interface TodoListProps {
  todos: Todo[];
  filter: Filter;
  onToggle: (id: string) => void;
  onUpdate: (
    id: string,
    updates: Partial<Pick<Todo, "title" | "priority" | "dueDate">>,
  ) => void;
  onDelete: (id: string) => void;
}

export function TodoList({
  todos,
  filter,
  onToggle,
  onUpdate,
  onDelete,
}: TodoListProps) {
  const visible = sortTodos(filterTodos(todos, filter));

  if (visible.length === 0) {
    const emptyMessages: Record<Filter, string> = {
      all: "还没有任务，添加一条开始吧",
      active: "没有进行中的任务",
      completed: "还没有已完成的任务",
    };
    return (
      <div className="rounded-xl border border-dashed border-zinc-200 py-16 text-center dark:border-zinc-700">
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          {emptyMessages[filter]}
        </p>
      </div>
    );
  }

  return (
    <ul className="space-y-2">
      {visible.map((todo) => (
        <TodoItem
          key={todo.id}
          todo={todo}
          onToggle={onToggle}
          onUpdate={onUpdate}
          onDelete={onDelete}
        />
      ))}
    </ul>
  );
}
