"use client";
import { createContext, useCallback, useContext, useEffect, useState } from "react";

export type Theme = "light" | "dark";

const STORAGE_KEY = "ecocycle-theme";

interface ThemeContextValue {
  theme: Theme;
  setTheme: (t: Theme) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue>({ theme: "light", setTheme: () => undefined, toggleTheme: () => undefined });

export function useTheme() {
  return useContext(ThemeContext);
}

function themeFromDocument(): Theme {
  if (typeof document !== "undefined" && document.documentElement.classList.contains("dark")) return "dark";
  return "light";
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  // The blocking inline script in the root layout has already applied the
  // correct class before first paint; mirror it into state.
  const [theme, setThemeState] = useState<Theme>(() => themeFromDocument());

  const apply = useCallback((next: Theme) => {
    setThemeState(next);
    const root = document.documentElement;
    root.classList.toggle("dark", next === "dark");
    root.style.colorScheme = next;
    try { localStorage.setItem(STORAGE_KEY, next); } catch { /* private mode */ }
  }, []);

  useEffect(() => {
    // Sync if the inline script resolved a different value than the first render.
    const current = themeFromDocument();
    if (current !== theme) apply(current);
    // Cross-tab sync.
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && (e.newValue === "light" || e.newValue === "dark")) apply(e.newValue);
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleTheme = useCallback(() => {
    apply(themeFromDocument() === "dark" ? "light" : "dark");
  }, [apply]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme: apply, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}
