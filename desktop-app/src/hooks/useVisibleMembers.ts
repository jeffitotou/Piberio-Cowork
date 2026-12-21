import { useCallback, useEffect, useMemo, useState } from "react";
import type { Member } from "../types";

const LS_SHOWN = "aisync.shown";
const LS_PINNED = "aisync.pinned";

function read(key: string): string[] | null {
  try {
    const v = JSON.parse(localStorage.getItem(key) ?? "null");
    return Array.isArray(v) ? v.filter((x) => typeof x === "string") : null;
  } catch { return null; }
}

/**
 * Qué colaboradores se ven en pantalla.
 * - `shown`: columnas visibles, en orden. Se recuerda en este PC.
 * - `pinned`: columnas fijadas (siempre a la izquierda y no se ocultan sin querer).
 * Por defecto: yo + el primer colaborador. Mi columna nunca desaparece del todo.
 */
export function useVisibleMembers(me: Member, members: Member[]) {
  const [shown, setShown] = useState<string[] | null>(() => read(LS_SHOWN));
  const [pinned, setPinned] = useState<string[]>(() => read(LS_PINNED) ?? [me.slug]);

  const valid = useMemo(() => new Set(members.map((m) => m.slug)), [members]);

  const visible = useMemo(() => {
    let slugs = (shown ?? []).filter((s) => valid.has(s));
    if (shown === null) {
      const first = members.find((m) => m.slug !== me.slug);
      slugs = [me.slug, ...(first ? [first.slug] : [])];
    }
    if (!slugs.length) slugs = [me.slug];
    const pins = pinned.filter((s) => slugs.includes(s));
    const rest = slugs.filter((s) => !pins.includes(s));
    return [...pins, ...rest].map((s) => members.find((m) => m.slug === s)!).filter(Boolean);
  }, [shown, pinned, members, me.slug, valid]);

  const persist = useCallback((next: string[]) => {
    setShown(next);
    localStorage.setItem(LS_SHOWN, JSON.stringify(next));
  }, []);

  const current = visible.map((m) => m.slug);

  const toggle = useCallback((slug: string) => {
    if (current.includes(slug)) {
      if (pinned.includes(slug) || current.length === 1) return; // fijadas no se ocultan
      persist(current.filter((s) => s !== slug));
    } else persist([...current, slug]);
  }, [current, pinned, persist]);

  const togglePin = useCallback((slug: string) => {
    setPinned((p) => {
      const next = p.includes(slug) ? p.filter((s) => s !== slug) : [...p, slug];
      localStorage.setItem(LS_PINNED, JSON.stringify(next));
      return next;
    });
    if (!current.includes(slug)) persist([...current, slug]);
  }, [current, persist]);

  const showAll = useCallback(() => persist(members.map((m) => m.slug)), [members, persist]);

  // Limpia slugs que ya no existen
  useEffect(() => {
    if (shown && shown.some((s) => !valid.has(s)) && valid.size) persist(shown.filter((s) => valid.has(s)));
  }, [shown, valid, persist]);

  return { visible, pinned, toggle, togglePin, showAll };
}
