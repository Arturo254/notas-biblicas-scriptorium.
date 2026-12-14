import { useCallback, useSyncExternalStore } from "react";

export type ThemeName = "noche" | "pergamino";
const KEY = "notas-biblicas-theme";
const listeners = new Set<() => void>();

const readStored = (): ThemeName => {
  try {
    const stored = localStorage.getItem(KEY);
    if (stored === "noche" || stored === "pergamino") return stored;
  } catch {
    /* almacenamiento no disponible */
  }
  return "noche";
};

let current: ThemeName = typeof window === "undefined" ? "noche" : readStored();

export function applyTheme(theme: ThemeName) {
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "noche" ? "#0d0c0a" : "#efe6d3");
}

if (typeof window !== "undefined") applyTheme(current);

export function setTheme(theme: ThemeName) {
  if (theme === current) return;
  current = theme;
  applyTheme(theme);
  try {
    localStorage.setItem(KEY, theme);
  } catch {
    /* sin persistencia */
  }
  listeners.forEach((listener) => listener());
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

/** Un único tema compartido por toda la app (landing, escritorio y avisos). */
export function useTheme() {
  const theme = useSyncExternalStore(subscribe, () => current, () => "noche" as ThemeName);
  const toggle = useCallback(() => setTheme(current === "noche" ? "pergamino" : "noche"), []);
  return { theme, setTheme, toggle };
}
