import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowDown, MessageSquareDashed } from "lucide-react";
import type { Filter, Member, Message } from "../types";
import { aiLabel } from "../utils/aiSources";
import { MessageItem } from "./MessageItem";
import { AiIcon } from "./AiIcon";


interface Props {
  member: Member;
  title: string;
  messages: Message[];
  projectId: string | null;
  working: boolean;
  onTogglePin: (m: Message) => void;
  /** Si hay varios colaboradores, permite elegir cuál ver en esta columna. */
  picker?: { options: Member[]; value: string; onChange: (slug: string) => void };
}

export function MessageColumn({ member, title, messages, projectId, working, onTogglePin, picker }: Props) {
  const author = member.slug;
  const [filter, setFilter] = useState<Filter>("todo");
  const [pending, setPending] = useState(0);
  const scroller = useRef<HTMLDivElement>(null);
  const atBottom = useRef(true);
  const prevLast = useRef<string | null>(null);
  const prevKey = useRef("");

  const filters = useMemo(() => {
    const srcs = [...new Set(messages.filter((m) => m.author === author).map((m) => m.ai_source))].sort();
    return [{ id: "todo", label: "Todo" }, ...srcs.map((s) => ({ id: s, label: aiLabel(s) }))];
  }, [messages, author]);

  const list = useMemo(
    () => messages.filter((m) => m.author === author && (filter === "todo" || m.ai_source === filter)),
    [messages, author, filter],
  );

  useLayoutEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const last = list.length ? list[list.length - 1].id : null;
    const key = `${projectId}|${filter}`;
    if (prevKey.current !== key || prevLast.current === null) {
      el.scrollTop = el.scrollHeight;
      setPending(0);
    } else if (last !== prevLast.current) {
      if (atBottom.current) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
      else setPending((p) => p + 1);
    }
    prevLast.current = last;
    prevKey.current = key;
  }, [list, projectId, filter]);

  const onScroll = () => {
    const el = scroller.current;
    if (!el) return;
    atBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
    if (atBottom.current) setPending(0);
  };

  const jump = () => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" });
    setPending(0);
  };

  return (
    <section className="relative flex h-full min-w-0 flex-col">
      <header className="flex items-center gap-3 border-b border-line px-4 py-2.5">
        <motion.span
          className="h-2 w-2 rounded-full"
          title={member.display_name}
          animate={working ? { backgroundColor: "#22e58b", boxShadow: ["0 0 0 0 rgba(34,229,139,.6)", "0 0 0 7px rgba(34,229,139,0)"] } : { backgroundColor: "#3a4160", boxShadow: "0 0 0 0 rgba(0,0,0,0)" }}
          transition={working ? { duration: 1.3, repeat: Infinity } : { duration: 0.3 }}
        />
        <div className="min-w-0">
          {picker ? (
            <select value={picker.value} onChange={(e) => picker.onChange(e.target.value)} className="max-w-full truncate rounded bg-transparent text-[13px] font-semibold outline-none">
              {picker.options.map((o) => <option key={o.slug} value={o.slug} className="bg-panel">Espacio de {o.display_name}</option>)}
            </select>
          ) : (
            <div className="truncate text-[13px] font-semibold">{title}</div>
          )}
          <div className="text-[11px] text-mute">{working ? "Trabajando..." : `${member.display_name} · ${list.length} mensajes`}</div>
        </div>
        <div className="ml-auto flex gap-1 rounded-lg bg-panel2 p-0.5">
          {filters.map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`relative rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${filter === f.id ? "text-ink" : "text-mute hover:text-ink"}`}
            >
              {filter === f.id && (
                <motion.span layoutId={`flt-${author}`} className="absolute inset-0 rounded-md bg-panel" transition={{ type: "spring", stiffness: 500, damping: 36 }} />
              )}
              <span className="relative flex items-center gap-1.5">{f.id !== "todo" && <AiIcon src={f.id} size={12} />}{f.label}</span>
            </button>
          ))}
        </div>
      </header>

      <div ref={scroller} onScroll={onScroll} className="flex-1 overflow-y-auto px-4 pt-4">
        {list.length === 0 && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-20 flex flex-col items-center gap-3 text-center">
            <div className="floaty grid h-14 w-14 place-items-center rounded-2xl border border-line bg-panel2 text-mute">
              <MessageSquareDashed size={26} />
            </div>
            <div className="text-[13px] font-medium">Aquí aparecerán los chats de {member.display_name}</div>
            <div className="max-w-[260px] text-[12px] text-mute">Abre Claude o Gemini con la extensión activa y los mensajes se sincronizan solos.</div>
          </motion.div>
        )}
        {list.map((m, i) => (
          <MessageItem key={m.id} message={m} animate={i >= list.length - 20} memberColor={member.color} onTogglePin={onTogglePin} />
        ))}
        <AnimatePresence>
          {working && (
            <motion.div
              key="typing"
              initial={{ opacity: 0, y: 8, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -4 }}
              className="mb-4 mr-auto flex w-fit items-center gap-2.5 rounded-2xl rounded-bl-md border border-line bg-panel px-4 py-2.5 text-[12px] text-mute"
            >
              <span className="flex gap-1">
                {[0, 1, 2].map((i) => (
                  <span key={i} className="dot h-1.5 w-1.5 rounded-full bg-live" style={{ animationDelay: `${i * 0.18}s` }} />
                ))}
              </span>
              {member.display_name} está escribiendo…
            </motion.div>
          )}
        </AnimatePresence>
        <div className="h-3" />
      </div>

      <AnimatePresence>
        {pending > 0 && (
          <motion.button
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            onClick={jump}
            className="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] font-semibold text-[#0e1017] shadow-lg"
            style={{ background: "linear-gradient(135deg,#22e58b,#7dffc4)", boxShadow: "0 0 20px -2px rgba(34,229,139,.6)" }}
          >
            Nuevo mensaje{pending > 1 ? "s" : ""} <ArrowDown size={13} />
          </motion.button>
        )}
      </AnimatePresence>
    </section>
  );
}
