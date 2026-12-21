import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ClipboardCopy, Copy, PinOff } from "lucide-react";
import type { ActivityEntry, Member, Message, Project } from "../types";
import { copyText, formatTime } from "../utils/clipboard";
import { aiGradient, aiLabel } from "../utils/aiSources";

type Tab = "hilos" | "contexto";

interface Props {
  open: boolean;
  projects: Project[];
  members: Member[];
  activeId: string | null;
  activity: ActivityEntry[];
  pinned: Message[];
  onUnpin: (m: Message) => void;
}

function ago(iso: string, now: number) {
  const s = Math.max(0, Math.round((now - new Date(iso).getTime()) / 1000));
  if (s < 60) return `hace ${s}s`;
  if (s < 3600) return `hace ${Math.round(s / 60)} min`;
  return `hace ${Math.round(s / 3600)} h`;
}

export function RightPanel({ open, projects, members, activeId, activity, pinned, onUnpin }: Props) {
  const [tab, setTab] = useState<Tab>("hilos");
  const [copiedAll, setCopiedAll] = useState(false);
  const nameOf = (id: string) => projects.find((p) => p.id === id)?.name ?? "?";
  const memberName = (slug: string) => members.find((m) => m.slug === slug)?.display_name ?? slug;
  const now = Date.now();

  const copyAll = async () => {
    const text = pinned
      .map((m) => `[${memberName(m.author)} · ${aiLabel(m.ai_source)} · ${m.role === "user" ? "pregunta" : "respuesta"}]\n${m.content}`)
      .join("\n\n---\n\n");
    if (await copyText(text)) { setCopiedAll(true); setTimeout(() => setCopiedAll(false), 1500); }
  };

  return (
    <motion.aside
      initial={false}
      animate={{ width: open ? 320 : 0, opacity: open ? 1 : 0 }}
      transition={{ type: "spring", stiffness: 380, damping: 38 }}
      className="shrink-0 overflow-hidden border-l border-line bg-panel"
    >
      <div className="flex h-full w-[320px] flex-col">
        <div className="flex gap-1 border-b border-line p-2">
          {(["hilos", "contexto"] as Tab[]).map((t) => (
            <button
              key={t} onClick={() => setTab(t)}
              className={`relative flex-1 rounded-lg px-3 py-1.5 text-[12px] font-medium capitalize ${tab === t ? "text-ink" : "text-mute hover:text-ink"}`}
            >
              {tab === t && <motion.span layoutId="rp-tab" className="absolute inset-0 rounded-lg bg-white/10" transition={{ type: "spring", stiffness: 500, damping: 38 }} />}
              <span className="relative">{t === "hilos" ? "Hilos" : `Contexto${pinned.length ? ` (${pinned.length})` : ""}`}</span>
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-3">
          <AnimatePresence mode="wait" initial={false}>
            {tab === "hilos" ? (
              <motion.div key="h" initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -8 }} transition={{ duration: 0.15 }}>
                {activity.length === 0 && <p className="mt-10 text-center text-[12px] text-mute">Sin actividad todavía. Aquí aparece "Trabajando..." cuando alguien usa Claude o Gemini con la extensión.</p>}
                {activity.map((e) => (
                  <div
                    key={`${e.project_id}|${e.author}|${e.ai_source}`}
                    className={`mb-2 rounded-xl border bg-panel2 p-2.5 ${e.project_id === activeId ? "border-line" : "border-transparent opacity-70"}`}
                    style={e.working ? { boxShadow: "0 0 16px -6px rgba(34,229,139,.7)", borderColor: "#22e58b66" } : undefined}
                  >
                    <div className="flex items-center gap-2 text-[12px]">
                      <span className="rounded-full px-2 py-0.5 text-[10px] font-semibold text-[#0e1017]" style={{ background: aiGradient(e.ai_source) }}>{aiLabel(e.ai_source)}</span>
                      <span className="font-medium">{memberName(e.author)}</span>
                      <span className="ml-auto text-[10.5px] text-mute">{ago(e.at, now)}</span>
                    </div>
                    <div className="mt-1 flex items-center gap-1.5 text-[11.5px] text-mute">
                      {e.working ? (
                        <>
                          <span className="flex gap-0.5">
                            {[0, 1, 2].map((i) => (
                              <motion.span key={i} className="h-1 w-1 rounded-full bg-live" animate={{ opacity: [0.2, 1, 0.2] }} transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }} />
                            ))}
                          </span>
                          <span className="text-live">Trabajando...</span>
                        </>
                      ) : <span>Terminó</span>}
                      <span className="ml-auto truncate">{nameOf(e.project_id)}</span>
                    </div>
                  </div>
                ))}
              </motion.div>
            ) : (
              <motion.div key="c" initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -8 }} transition={{ duration: 0.15 }}>
                <button
                  disabled={!pinned.length} onClick={copyAll}
                  className="mb-3 flex w-full items-center justify-center gap-2 rounded-lg py-2 text-[12px] font-semibold text-[#0e1017] disabled:opacity-30"
                  style={{ background: "linear-gradient(135deg,#ff7b54,#ffb26b)" }}
                >
                  <ClipboardCopy size={14} /> {copiedAll ? "¡Copiado!" : "Copiar todo el contexto"}
                </button>
                {pinned.length === 0 && <p className="mt-8 text-center text-[12px] text-mute">Fija mensajes con el icono de pin para armar el contexto del proyecto.</p>}
                <AnimatePresence initial={false}>
                  {pinned.map((m) => (
                    <motion.div key={m.id} layout initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }}
                      className="mb-2 rounded-xl border border-line bg-panel2 p-2.5">
                      <div className="mb-1 flex items-center gap-1.5 text-[10.5px] text-mute">
                        <span className="rounded-full px-1.5 py-0.5 font-semibold text-[#0e1017]" style={{ background: aiGradient(m.ai_source) }}>{aiLabel(m.ai_source)}</span>
                        <span>{memberName(m.author)} · {formatTime(m.created_at)}</span>
                      </div>
                      <p className="line-clamp-5 whitespace-pre-wrap break-words text-[12px] text-ink/80">{m.content}</p>
                      <div className="mt-2 flex gap-1">
                        <button onClick={() => void copyText(m.content)} className="flex items-center gap-1 rounded-md bg-white/5 px-2 py-1 text-[11px] text-mute hover:bg-white/10 hover:text-ink"><Copy size={11} /> Copiar</button>
                        <button onClick={() => onUnpin(m)} className="flex items-center gap-1 rounded-md bg-white/5 px-2 py-1 text-[11px] text-mute hover:bg-white/10 hover:text-ink"><PinOff size={11} /> Desfijar</button>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.aside>
  );
}
