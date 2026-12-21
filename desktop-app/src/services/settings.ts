// Ajustes de la app, guardados en local (localStorage) y aplicados al documento.
import { useSyncExternalStore } from "react";

export type ThemePref = "system" | "light" | "dark";
export type TextSize = "s" | "m" | "l" | "xl";

export interface Settings {
  theme: ThemePref;
  muted: boolean;
  /** 0 a 1 */
  volume: number;
  reduceMotion: boolean;
  textSize: TextSize;
  /** Proporción de la columna izquierda en vista de 2 (0.2 a 0.8). */
  splitRatio: number;
  /** Columna enfocada (índice) o null para repartir. */
  focus: number | null;
}

const KEY = "aisync.settings";
export const TEXT_SCALE: Record<TextSize, number> = { s: 0.9, m: 1, l: 1.12, xl: 1.25 };

const defaults = (): Settings => ({
  theme: "system",
  muted: false,
  volume: 0.8,
  reduceMotion: typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches,
  textSize: "m",
  splitRatio: 0.5,
  focus: null,
});

function load(): Settings {
  const base = defaults();
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...base, ...(JSON.parse(raw) as Partial<Settings>) };
  } catch { /* datos corruptos: se usan los valores por defecto */ }
  // Migración de claves antiguas
  if (localStorage.getItem("aisync.muted") === "1") base.muted = true;
  const r = Number(localStorage.getItem("aisync.split"));
  if (r >= 0.2 && r <= 0.8) base.splitRatio = r;
  return base;
}

let state: Settings = load();
const listeners = new Set<() => void>();

export const getSettings = () => state;

export function applySettings(s: Settings = state) {
  const el = document.documentElement;
  if (s.theme === "system") el.removeAttribute("data-theme");
  else el.setAttribute("data-theme", s.theme);
  el.setAttribute("data-motion", s.reduceMotion ? "reduced" : "full");
  el.style.setProperty("--text-scale", String(TEXT_SCALE[s.textSize] ?? 1));
}

export function updateSettings(patch: Partial<Settings>) {
  state = { ...state, ...patch };
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* sin espacio */ }
  applySettings();
  listeners.forEach((l) => l());
}

export function resetLayout() {
  updateSettings({ splitRatio: 0.5, focus: null });
}

const subscribe = (cb: () => void) => { listeners.add(cb); return () => { listeners.delete(cb); }; };
export const useSettings = (): Settings => useSyncExternalStore(subscribe, getSettings);

applySettings();
