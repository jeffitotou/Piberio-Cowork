import type { ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bot, PanelRight, Settings, Volume2, VolumeX } from "lucide-react";

interface Props {
  title: string;
  muted: boolean;
  panelOpen: boolean;
  onToggleMute: () => void;
  onTogglePanel: () => void;
  picker?: ReactNode;
  layout?: ReactNode;
  onOpenSettings: () => void;
  onOpenAis: () => void;
}

export function TopBar({ title, muted, panelOpen, onToggleMute, onTogglePanel, picker, layout, onOpenSettings, onOpenAis }: Props) {
  const btn = "flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[12px] text-mute hv hover:text-ink";
  return (
    <div className="flex h-11 shrink-0 items-center gap-2 border-b border-line bg-bg px-4">
      <span className="text-[14px] font-semibold"># {title.replace(/^#/, "")}</span>
      <div className="ml-auto flex items-center gap-1">
        {layout}
        {picker}
        <button onClick={onToggleMute} className={btn} title={muted ? "Activar sonidos" : "Silenciar"}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.span key={String(muted)} initial={{ scale: 0.5, rotate: -30, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }} exit={{ scale: 0.5, opacity: 0 }} transition={{ duration: 0.14 }} className={muted ? "text-red-400" : "text-live"}>
              {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
            </motion.span>
          </AnimatePresence>
          {muted ? "Unmute" : "Mute"}
        </button>
        <button onClick={onOpenAis} className={btn} title="Abrir Claude, Gemini, ChatGPT... como apps"><Bot size={15} className="text-claude" /> Mis IAs</button>
        <button onClick={onOpenSettings} className={`${btn} group`} title="Configuración">
          <motion.span whileHover={{ rotate: 90 }} transition={{ type: "spring", stiffness: 200, damping: 14 }} className="text-[#9d4edd]"><Settings size={15} /></motion.span>
        </button>
        <button onClick={onTogglePanel} className={`${btn} ${panelOpen ? "text-ink" : ""}`} title="Panel derecho">
          <motion.span animate={{ rotate: panelOpen ? 0 : 180 }} transition={{ type: "spring", stiffness: 300, damping: 20 }}><PanelRight size={15} /></motion.span>
        </button>
      </div>
    </div>
  );
}
