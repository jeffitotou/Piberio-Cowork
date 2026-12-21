// Configuración de conexión guardada SOLO en este equipo (localStorage del WebView).
// Nunca hay URL ni clave por defecto: cada instalación usa su propio Supabase.
const LS_KEY = "aisync.config";

export interface AppConfig { url: string; key: string }

// Solo en desarrollo (npm run dev) se permite precargar desde .env.
// En el build de producción este bloque se elimina, así el instalador nunca lleva claves.
const DEV_ENV: AppConfig = import.meta.env.DEV
  ? { url: import.meta.env.VITE_SUPABASE_URL ?? "", key: import.meta.env.VITE_SUPABASE_ANON_KEY ?? "" }
  : { url: "", key: "" };

export function getConfig(): AppConfig {
  let ls: Partial<AppConfig> = {};
  try { ls = JSON.parse(localStorage.getItem(LS_KEY) || "{}"); } catch { /* ignorar */ }
  return { url: ls.url || DEV_ENV.url, key: ls.key || DEV_ENV.key };
}

export function isConfigured(): boolean {
  const c = getConfig();
  return Boolean(c.url && c.key);
}

export function saveConfig(cfg: AppConfig) {
  localStorage.setItem(LS_KEY, JSON.stringify({ url: cfg.url, key: cfg.key }));
}

export function clearConfig() {
  localStorage.removeItem(LS_KEY);
}

/** Devuelve la URL limpia (https://xxxx.supabase.co) o null si no es válida. */
export function normalizeUrl(raw: string): string | null {
  const t = raw.trim();
  if (!t) return null;
  try {
    const u = new URL(/^https?:\/\//i.test(t) ? t : `https://${t}`);
    if (u.protocol !== "https:" || !/^[a-z0-9-]+\.supabase\.co$/i.test(u.hostname)) return null;
    return u.origin;
  } catch { return null; }
}

/** Valida la clave pegada. Rechaza la `service_role` (da acceso total: no debe vivir en una app de escritorio). */
export function validateKey(raw: string): { ok: boolean; message?: string } {
  const k = raw.trim();
  if (!k) return { ok: false };
  if (k.startsWith("sb_secret_")) return { ok: false, message: "Esa es una clave secreta. Usa la clave anon / publishable." };
  if (k.startsWith("sb_publishable_")) return { ok: true };
  const parts = k.split(".");
  if (parts.length !== 3) return { ok: false, message: "No parece una clave anon de Supabase (empieza por eyJ… o sb_publishable_…)." };
  try {
    const payload = JSON.parse(atob(parts[1].replace(/-/g, "+").replace(/_/g, "/")));
    if (payload.role === "service_role") return { ok: false, message: "Esa es la clave service_role (secreta). Usa la clave anon public." };
    return { ok: true };
  } catch { return { ok: false, message: "La clave no se puede leer. Cópiala completa." }; }
}
