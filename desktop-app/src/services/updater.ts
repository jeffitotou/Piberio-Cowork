import { useSyncExternalStore } from "react";

// Estado de las actualizaciones. Módulo con un mini-store para que lo compartan
// el aviso automático (App) y el botón "Buscar actualizaciones" (Ajustes).
export type UpdateStatus = "idle" | "checking" | "none" | "available" | "downloading" | "installing" | "error";

export interface UpdateState {
  status: UpdateStatus;
  version: string;
  notes: string;
  date: string;
  progress: number; // 0..1 (0 si no se conoce el tamaño)
  error: string;
  dialogOpen: boolean;
}

let state: UpdateState = { status: "idle", version: "", notes: "", date: "", progress: 0, error: "", dialogOpen: false };
const listeners = new Set<() => void>();
const set = (p: Partial<UpdateState>) => { state = { ...state, ...p }; listeners.forEach((l) => l()); };

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let pending: any = null;

const inTauri = () => typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;

export function useUpdater(): UpdateState {
  return useSyncExternalStore((cb) => { listeners.add(cb); return () => { listeners.delete(cb); }; }, () => state);
}

export function openUpdateDialog() { set({ dialogOpen: true }); }
export function closeUpdateDialog() { if (state.status !== "downloading" && state.status !== "installing") set({ dialogOpen: false }); }

/** Busca una versión nueva. `silent`: no molesta si no hay nada o falla (aviso automático). */
export async function checkForUpdates(silent: boolean): Promise<void> {
  if (!inTauri() || state.status === "checking" || state.status === "downloading" || state.status === "installing") return;
  set({ status: "checking", error: "" });
  try {
    const { check } = await import("@tauri-apps/plugin-updater");
    const up = await check();
    if (!up) { set({ status: "none" }); return; }
    pending = up;
    set({ status: "available", version: up.version, notes: up.body ?? "", date: up.date ?? "", dialogOpen: true });
  } catch (e) {
    set({ status: silent ? "idle" : "error", error: String((e as Error)?.message ?? e) });
  }
}

/** Descarga, instala y reinicia la app. */
export async function installUpdate(): Promise<void> {
  if (!pending) return;
  set({ status: "downloading", progress: 0, error: "" });
  try {
    let total = 0, got = 0;
    await pending.downloadAndInstall((ev: { event: string; data?: { contentLength?: number; chunkLength?: number } }) => {
      if (ev.event === "Started") total = ev.data?.contentLength ?? 0;
      else if (ev.event === "Progress") { got += ev.data?.chunkLength ?? 0; set({ progress: total ? Math.min(1, got / total) : 0 }); }
      else if (ev.event === "Finished") set({ status: "installing", progress: 1 });
    });
    set({ status: "installing", progress: 1 });
    const { relaunch } = await import("@tauri-apps/plugin-process");
    await relaunch();
  } catch (e) {
    set({ status: "error", error: String((e as Error)?.message ?? e) });
  }
}

export function startAutoCheck() {
  const first = setTimeout(() => void checkForUpdates(true), 4000);
  const every = setInterval(() => void checkForUpdates(true), 6 * 60 * 60_000);
  return () => { clearTimeout(first); clearInterval(every); };
}
