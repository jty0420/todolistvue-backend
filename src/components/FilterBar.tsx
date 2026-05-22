"use client";

import type { Filter } from "@/types/todo";

interface FilterBarProps {
  filter: Filter;
  onFilterChange: (filter: Filter) => void;
  counts: { all: number; active: number; completed: number };
}

const filters: { value: Filter; label: string }[] = [
  { value: "all", label: "全部" },
  { value: "active", label: "进行中" },
  { value: "completed", label: "已完成" },
];

export function FilterBar({ filter, onFilterChange, counts }: FilterBarProps) {
  return (
    <div className="flex gap-1 rounded-xl bg-zinc-100 p-1 dark:bg-zinc-800/80">
      {filters.map(({ value, label }) => {
        const count =
          value === "all"
            ? counts.all
            : value === "active"
              ? counts.active
              : counts.completed;
        const active = filter === value;
        return (
          <button
            key={value}
            type="button"
            onClick={() => onFilterChange(value)}
            className={`flex-1 rounded-lg px-3 py-2 text-sm font-medium transition ${
              active
                ? "bg-white text-zinc-900 shadow-sm dark:bg-zinc-700 dark:text-zinc-50"
                : "text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200"
            }`}
          >
            {label}
            <span className="ml-1.5 tabular-nums text-zinc-400 dark:text-zinc-500">
              {count}
            </span>
          </button>
        );
      })}
    </div>
  );
}
