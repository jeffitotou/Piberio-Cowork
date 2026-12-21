import { useEffect, useMemo, useState } from "react";
import { getClient } from "../services/supabase";
import type { ActivityEntry, ActivityPayload, Project } from "../types";

const WORKING_TTL = 20_000; // la extensión repite "working" cada ~4 s

/** Escucha el Broadcast `status` de la extensión en `activity:<project_id>` para cada proyecto. */
export function useActivity(projects: Project[]) {
  const [raw, setRaw] = useState<Record<string, ActivityPayload & { project_id: string }>>({});
  const [now, setNow] = useState(Date.now());
  const idsKey = projects.map((p) => p.id).join(",");

  useEffect(() => {
    const db = getClient();
    const channels = idsKey
      .split(",")
      .filter(Boolean)
      .map((id) =>
        db
          .channel(`activity:${id}`)
          .on("broadcast", { event: "status" }, ({ payload }) => {
            const p = payload as ActivityPayload;
            if (!p?.author || !p?.ai_source) return;
            setRaw((r) => ({ ...r, [`${id}|${p.author}|${p.ai_source}`]: { ...p, project_id: id } }));
          })
          .subscribe(),
      );
    return () => { channels.forEach((c) => void db.removeChannel(c)); };
  }, [idsKey]);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 3000);
    return () => clearInterval(t);
  }, []);

  const entries: ActivityEntry[] = useMemo(
    () =>
      Object.values(raw)
        .map((e) => ({ ...e, working: e.state === "working" && now - new Date(e.at).getTime() < WORKING_TTL }))
        .sort((a, b) => b.at.localeCompare(a.at)),
    [raw, now],
  );

  return { entries, now };
}
