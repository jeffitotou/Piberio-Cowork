import { useCallback, useEffect, useState } from "react";
import { fetchMembers } from "../services/members";
import { getClient } from "../services/supabase";
import type { Member } from "../types";

/** Miembros del workspace en vivo (Realtime en la tabla members). */
export function useMembers() {
  const [members, setMembers] = useState<Member[]>([]);
  const [loaded, setLoaded] = useState(false);

  const reload = useCallback(async () => {
    try { setMembers(await fetchMembers()); } catch { /* el error ya se muestra en otros hooks */ }
    finally { setLoaded(true); }
  }, []);

  useEffect(() => {
    void reload();
    const ch = getClient()
      .channel("members-live")
      .on("postgres_changes", { event: "*", schema: "public", table: "members" }, (p) => {
        const row = p.new as Member;
        if (!row?.id) return;
        setMembers((prev) => (prev.some((x) => x.id === row.id) ? prev.map((x) => (x.id === row.id ? row : x)) : [...prev, row]));
      })
      .subscribe();
    return () => { void getClient().removeChannel(ch); };
  }, [reload]);

  return { members, loaded, reload };
}
