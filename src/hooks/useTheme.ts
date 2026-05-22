"use client";

import { useCallback, useEffect, useState } from "react";
import { loadFromStorage, saveToStorage } from "@/lib/storage";

export type Theme = "light" | "dark";

const STORAGE_KEY = "todolist-theme";

function getSystemTheme(): Theme {
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

export function useTheme() {
  const [theme, setThemeState] = useState<Theme>("light");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const stored = loadFromStorage<Theme | null>(STORAGE_KEY, null);
    setThemeState(stored ?? getSystemTheme());
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    document.documentElement.classList.toggle("dark", theme === "dark");
    saveToStorage(STORAGE_KEY, theme);
  }, [theme, mounted]);

  const toggleTheme = useCallback(() => {
    setThemeState((t) => (t === "dark" ? "light" : "dark"));
  }, []);

  return { theme, toggleTheme, mounted };
}
