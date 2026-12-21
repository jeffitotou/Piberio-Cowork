import { invoke } from "@tauri-apps/api/core";
import { getConfig } from "../services/config";

export const isTauri = () => typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;

/** Abre un enlace https en el navegador del sistema (o en una pestaña si se usa en navegador). */
export async function openUrl(url: string): Promise<void> {
  if (isTauri()) {
    try { await invoke("open_external", { url }); return; } catch { /* sigue al plan B */ }
  }
  window.open(url, "_blank", "noopener");
}

/** Abre un sitio de IA en una ventana propia de la app (solo en la app de escritorio). */
export async function openAiWindow(id: string, title: string, url: string): Promise<void> {
  await invoke("open_ai_window", { label: `ia-${id}`, title, url });
}

/** Referencia del proyecto Supabase (xxxx de https://xxxx.supabase.co) si ya hay conexión guardada. */
export function projectRef(): string | null {
  const m = getConfig().url.match(/^https:\/\/([a-z0-9-]+)\.supabase\.co/i);
  return m ? m[1] : null;
}

/** Enlaces exactos al panel de Supabase. Con proyecto conectado van directos a él; si no, usan "_" (Supabase pide elegir). */
export function supabaseLinks() {
  const p = projectRef() ?? "_";
  const base = `https://supabase.com/dashboard/project/${p}`;
  return {
    newProject: "https://supabase.com/dashboard/new",
    signIn: "https://supabase.com/dashboard/sign-in",
    sqlEditor: `${base}/sql/new`,
    apiKeys: `${base}/settings/api-keys`,
    dataApi: `${base}/settings/api`,
  };
}
