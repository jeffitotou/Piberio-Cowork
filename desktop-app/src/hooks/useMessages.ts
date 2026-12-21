import { useCallback, useEffect, useRef, useState } from "react";
import { fetchMessages, setPinned } from "../services/api";
import { getClient } from "../services/supabase";
import type { Author, ConnStatus, Message } from "../types";

/**
 * Mensajes del proyecto activo + canal Realtime global de `messages`
 * (inserciones de cualquier proyecto -> indicador de no leído).
 */
export function useMessages(activeId: string | null, onIncoming: (m: Message) => void) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [unread, setUnread] = useState<Set<string>>(new Set());
  const [status, setStatus] = useState<ConnStatus>("connecting");
  const [lastSeen, setLastSeen] = useState<Record<Author, number>>({});
  const [error, setError] = useState<string | null>(null);

  const activeRef = useRef(activeId);
  const cbRef = useRef(onIncoming);
  useEffect(() => { activeRef.current = activeId; cbRef.current = onIncoming; });

  // Carga al cambiar de proyecto
  useEffect(() => {
    if (!activeId) { setMessages([]); return; }
    let cancelled = false;
    setMessages([]);
    setUnread((u) => { if (!u.has(activeId)) return u; const n = new Set(u); n.delete(activeId); return n; });
    fetchMessages(activeId)
      .then((m) => { if (!cancelled) { setMessages(m); setError(null); } })
      .catch((e: Error) => { if (!cancelled) setError(e.message); });
    return () => { cancelled = true; };
  }, [activeId]);

  // Canal Realtime único
  useEffect(() => {
    const ch = getClient()
      .channel("messages-live")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "messages" }, (p) => {
        const m = p.new as Message;
        setLastSeen((s) => ({ ...s, [m.author]: Date.now() }));
        if (m.project_id === activeRef.current) {
          setMessages((prev) => (prev.some((x) => x.id === m.id) ? prev : [...prev, m]));
        } else {
          setUnread((u) => new Set(u).add(m.project_id));
        }
        cbRef.current(m);
      })
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "messages" }, (p) => {
        const m = p.new as Message;
        setMessages((prev) => prev.map((x) => (x.id === m.id ? { ...x, is_pinned: m.is_pinned } : x)));
      })
      .subscribe((s) => {
        if (s === "SUBSCRIBED") setStatus("online");
        else if (s === "CHANNEL_ERROR" || s === "TIMED_OUT" || s === "CLOSED") setStatus("offline");
      });
    return () => { void getClient().removeChannel(ch); };
  }, []);

  const togglePin = useCallback(async (m: Message) => {
    const next = !m.is_pinned;
    setMessages((prev) => prev.map((x) => (x.id === m.id ? { ...x, is_pinned: next } : x))); // optimista
    try {
      await setPinned(m.id, next);
    } catch (e) {
      setMessages((prev) => prev.map((x) => (x.id === m.id ? { ...x, is_pinned: !next } : x)));
      setError((e as Error).message);
      throw e;
    }
  }, []);

  return { messages, unread, status, lastSeen, error, togglePin };
}
