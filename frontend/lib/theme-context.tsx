"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { Sun, Moon, Laptop } from "lucide-react";

type Theme = "dark" | "light" | "system";

interface ThemeContextType {
  theme: Theme;
  resolvedTheme: "dark" | "light";
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>("dark");
  const [resolvedTheme, setResolvedTheme] = useState<"dark" | "light">("dark");
  const [mounted, setMounted] = useState(false);

  const applyTheme = (targetTheme: Theme) => {
    const root = document.documentElement;
    root.classList.add("theme-transition");

    let actual: "dark" | "light" = "dark";
    if (targetTheme === "system") {
      actual = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    } else {
      actual = targetTheme;
    }

    if (actual === "dark") {
      root.classList.add("dark");
      root.classList.remove("light");
    } else {
      root.classList.remove("dark");
      root.classList.add("light");
    }

    setResolvedTheme(actual);

    const timeout = setTimeout(() => {
      root.classList.remove("theme-transition");
    }, 250);

    return () => clearTimeout(timeout);
  };

  useEffect(() => {
    setMounted(true);
    try {
      const storedTheme = (localStorage.getItem("suraksha_theme") as Theme) || "dark";
      setThemeState(storedTheme);
      applyTheme(storedTheme);
    } catch {
      applyTheme("dark");
    }

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleSystemChange = () => {
      const current = localStorage.getItem("suraksha_theme") as Theme;
      if (current === "system") {
        applyTheme("system");
      }
    };

    mediaQuery.addEventListener("change", handleSystemChange);
    return () => mediaQuery.removeEventListener("change", handleSystemChange);
  }, []);

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme);
    try {
      localStorage.setItem("suraksha_theme", newTheme);
    } catch (e) {
      console.error("Failed to save theme in localStorage", e);
    }
    applyTheme(newTheme);
  };

  const toggleTheme = () => {
    const next = resolvedTheme === "dark" ? "light" : "dark";
    setTheme(next);
  };

  return (
    <ThemeContext.Provider value={{ theme, resolvedTheme, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}

/**
 * Reusable Theme Toggle Button with smooth micro-animation
 */
export function ThemeToggle({ className = "" }: { className?: string }) {
  const { theme, resolvedTheme, setTheme } = useTheme();

  return (
    <div
      className={`inline-flex items-center p-1 rounded-xl bg-slate-800/80 dark:bg-[#101827] border border-slate-700/60 dark:border-white/10 ${className}`}
      role="group"
      aria-label="Theme selector"
    >
      <button
        type="button"
        onClick={() => setTheme("light")}
        title="Light theme"
        className={`p-1.5 rounded-lg text-xs font-medium transition-all ${
          theme === "light"
            ? "bg-white text-slate-900 shadow-sm"
            : "text-slate-400 hover:text-slate-200"
        }`}
      >
        <Sun className="w-3.5 h-3.5" />
      </button>

      <button
        type="button"
        onClick={() => setTheme("dark")}
        title="Dark theme"
        className={`p-1.5 rounded-lg text-xs font-medium transition-all ${
          theme === "dark"
            ? "bg-[#151F30] text-emerald-400 shadow-sm border border-emerald-500/30"
            : "text-slate-400 hover:text-slate-200"
        }`}
      >
        <Moon className="w-3.5 h-3.5" />
      </button>

      <button
        type="button"
        onClick={() => setTheme("system")}
        title="System preference"
        className={`p-1.5 rounded-lg text-xs font-medium transition-all ${
          theme === "system"
            ? "bg-white dark:bg-[#151F30] text-slate-900 dark:text-emerald-400 shadow-sm"
            : "text-slate-400 hover:text-slate-200"
        }`}
      >
        <Laptop className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}

