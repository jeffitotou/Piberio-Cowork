import { useState } from "react";
import { motion } from "framer-motion";
import { Hash, Plus, Trash2 } from "lucide-react";
import type { ConnStatus, Member, Project } from "../types";
import { MemberAvatar } from "./MemberAvatar";
import { Logo } from "./Logo";
import { projectColor } from "../utils/aiSources";

export type Presence = "working" | "online" | "idle";

interface Props {
  projects: Project[];
  activeId: string | null;
  unread: Set<string>;
  status: ConnStatus;
  members: Member[];
  mySlug: string;
  presence: Record<string, Presence>;
  onEditProfile: () => void;
  onSelect: (id: string) => void;
  onCreate: (name: string) => Promise<void>;
  onDelete: (p: Project) => void;
}

const STATUS = {
  online: { color: "#22e58b", label: "Conectado a Supabase" },
  connecting: { color: "#ffb26b", label: "Conectando..." },
  offline: { color: "#ff5c6c", label: "Sin conexión" },
} as const;
const PRES = {
  working: { color: "#22e58b", label: "Trabajando..." },
  online: { color: "#4e8cff", label: "En línea" },
  idle: { color: "#4a516b", label: "Sin actividad" },
} as const;

export function Sidebar({ projects, activeId, unread, status, members, mySlug, presence, onEditProfile, onSelect, onCreate, onDelete }: Props) {
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const [err, setErr] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      await onCreate(name);
      setName(""); setAdding(false); setErr("");
    } catch (x) { setErr((x as Error).message); }
  };

  return (
    <aside className="flex w-60 shrink-0 flex-col border-r border-line bg-panel">
      <div className="flex items-center gap-2 px-4 pb-2 pt-4">
        <Logo size={26} />
        <span className="text-[13px] font-semibold tracking-tight">AI Sync Workspace</span>
      </div>

      <div className="px-3 pb-2 pt-2">
        {adding ? (
          <form onSubmit={submit}>
            <input
              autoFocus value={name} onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === "Escape" && setAdding(false)}
              placeholder="nombre-del-proyecto"
              className="w-full rounded-lg border border-line bg-bg px-2.5 py-1.5 text-[13px] outline-none focus:border-live/60"
            />
            {err && <div className="mt-1 text-[11px] text-red-400">{err}</div>}
          </form>
        ) : (
          <button
            onClick={() => setAdding(true)}
            className="flex w-full items-center gap-2 rounded-lg border border-dashed border-line px-2.5 py-1.5 text-[13px] text-mute transition-colors hover:border-claude/60 hover:text-ink"
          >
            <Plus size={14} /> Nuevo proyecto
          </button>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto px-2 py-1">
        {projects.map((p) => {
          const active = p.id === activeId;
          return (
            <motion.div key={p.id} layout="position" className="group relative mb-0.5">
            <button
              onClick={() => onSelect(p.id)}
              className={`relative flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[13px] transition-colors ${active ? "text-ink" : "text-mute hover:bg-white/5 hover:text-ink"}`}
            >
              {active && (
                <motion.span layoutId="proj-active" className="absolute inset-0 rounded-lg bg-white/10" transition={{ type: "spring", stiffness: 500, damping: 38 }} />
              )}
              <motion.span whileHover={{ scale: 1.25, rotate: -8 }} className="relative shrink-0" style={{ color: projectColor(p.name) }}><Hash size={14} strokeWidth={2.4} /></motion.span>
              <span className="relative truncate">{p.name.replace(/^#/, "")}</span>
              {unread.has(p.id) && !active && (
                <motion.span
                  className="relative ml-auto mr-5 h-2 w-2 rounded-full bg-live group-hover:opacity-0"
                  animate={{ boxShadow: ["0 0 0 0 rgba(34,229,139,.6)", "0 0 0 6px rgba(34,229,139,0)"] }}
                  transition={{ duration: 1.4, repeat: Infinity }}
                />
              )}
            </button>
            <button
              onClick={() => onDelete(p)}
              title="Borrar proyecto"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-mute opacity-0 transition-all hover:bg-red-500/15 hover:text-red-400 focus-visible:opacity-100 group-hover:opacity-100"
            >
              <Trash2 size={13} />
            </button>
            </motion.div>
          );
        })}
      </nav>

      <footer className="space-y-2 border-t border-line p-3 text-[12px]">
        <div className="flex items-center gap-2 text-mute">
          <span className="h-2 w-2 rounded-full" style={{ background: STATUS[status].color, boxShadow: `0 0 8px ${STATUS[status].color}` }} />
          {STATUS[status].label}
        </div>
        <div className="max-h-44 space-y-2 overflow-y-auto">
          {members.map((m) => {
            const pr = PRES[presence[m.slug] ?? "idle"];
            const mine = m.slug === mySlug;
            return (
              <div key={m.id} className="flex items-center gap-2">
                <MemberAvatar member={m} size={24} />
                <div className="min-w-0 leading-tight">
                  <div className="truncate text-[12px] text-ink">
                    {m.display_name}
                    {mine && (
                      <>
                        {" "}<span className="text-mute">(tú)</span>{" "}
                        <button onClick={onEditProfile} className="text-[10.5px] text-mute underline hover:text-ink">editar</button>
                      </>
                    )}
                  </div>
                  <div className="flex items-center gap-1 text-[10.5px] text-mute">
                    <span className="h-1.5 w-1.5 rounded-full" style={{ background: pr.color }} />
                    {pr.label}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </footer>
    </aside>
  );
}
