import { createClient } from "@supabase/supabase-js";

export type CheckState = "idle" | "running" | "ok" | "fail";
export interface CheckResult { id: string; label: string; state: CheckState; detail?: string }

interface SetupCheckPayload {
  schema_version: string | null;
  tables: Record<string, boolean>;
  realtime: Record<string, boolean>;
}

const TABLES = ["workspaces", "projects", "members", "messages"];
const RT = ["messages", "projects", "members"];

export const INITIAL_CHECKS: CheckResult[] = [
  { id: "conn", label: "Conexión con Supabase", state: "idle" },
  { id: "schema", label: "Esquema v2 instalado", state: "idle" },
  { id: "tables", label: "Tablas: workspaces, projects, members, messages", state: "idle" },
  { id: "rt-pub", label: "Realtime activado en messages, projects y members", state: "idle" },
  { id: "rt-live", label: "Canal Realtime en vivo", state: "idle" },
];

/** Ejecuta las comprobaciones una a una; `onUpdate` recibe la lista completa tras cada cambio. */
export async function runSetupCheck(url: string, key: string, onUpdate: (r: CheckResult[]) => void): Promise<boolean> {
  const res = INITIAL_CHECKS.map((c) => ({ ...c }));
  const set = (id: string, state: CheckState, detail?: string) => {
    const i = res.findIndex((r) => r.id === id);
    res[i] = { ...res[i], state, detail };
    onUpdate(res.map((r) => ({ ...r })));
  };
  const skipRest = (from: number) => { for (let i = from; i < res.length; i++) res[i].state = "idle"; onUpdate(res.map((r) => ({ ...r }))); };

  const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  try {
    set("conn", "running");
    const { data, error } = await db.rpc("setup_check");
    if (error) {
      const missing = /setup_check|schema cache|function/i.test(error.message) && !/jwt|apikey/i.test(error.message);
      if (missing) {
        set("conn", "ok");
        set("schema", "fail", "No se encontró setup_check(). Ejecuta el SQL del paso 2 en el SQL Editor.");
        skipRest(2);
      } else {
        set("conn", "fail", error.message.includes("Invalid API key") ? "La clave anon no es válida." : error.message);
        skipRest(1);
      }
      return false;
    }
    set("conn", "ok");

    const p = data as SetupCheckPayload;
    set("schema", "running");
    const v = Number(p.schema_version ?? 0);
    if (v >= 2) set("schema", "ok", `Versión ${v}`); else set("schema", "fail", "Esquema antiguo. Vuelve a ejecutar el SQL del paso 2.");

    const missingT = TABLES.filter((t) => !p.tables?.[t]);
    set("tables", missingT.length ? "fail" : "ok", missingT.length ? `Faltan: ${missingT.join(", ")}` : undefined);

    const missingR = RT.filter((t) => !p.realtime?.[t]);
    set("rt-pub", missingR.length ? "fail" : "ok", missingR.length ? `Sin Realtime: ${missingR.join(", ")}` : undefined);

    set("rt-live", "running");
    const live = await new Promise<string | null>((resolve) => {
      const timer = setTimeout(() => resolve("Tiempo agotado conectando el WebSocket (revisa tu red)."), 8000);
      db.channel("setup-check").subscribe((s, err) => {
        if (s === "SUBSCRIBED") { clearTimeout(timer); resolve(null); }
        else if (s === "CHANNEL_ERROR" || s === "TIMED_OUT") { clearTimeout(timer); resolve(err?.message ?? "No se pudo abrir el canal."); }
      });
    });
    set("rt-live", live ? "fail" : "ok", live ?? undefined);

    return res.every((r) => r.state === "ok");
  } catch (e) {
    const i = res.findIndex((r) => r.state === "running");
    if (i >= 0) set(res[i].id, "fail", (e as Error).message);
    return false;
  } finally {
    void db.removeAllChannels();
  }
}
