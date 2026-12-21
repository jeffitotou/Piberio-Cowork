import { motion } from "framer-motion";
import { MousePointer2 } from "lucide-react";

export interface Scene {
  url: string;
  side: string[];       // elementos del menú lateral
  active: number;       // menú resaltado
  block: string;        // texto del recuadro/botón objetivo
  caption: string;
  app?: boolean;        // true: ventana de la app en lugar de navegador
}

/** Animación sencilla: ventana con un cursor que va al elemento a pulsar. */
export function MockScreen({ scene }: { scene: Scene }) {
  return (
    <div className="overflow-hidden rounded-xl border border-line bg-bg">
      <div className="flex items-center gap-1.5 border-b border-line bg-panel2 px-3 py-1.5">
        {["#ff5c6c", "#ffb26b", "#22e58b"].map((c) => <span key={c} className="h-2 w-2 rounded-full" style={{ background: c }} />)}
        <span className="ml-2 truncate rounded bg-bg px-2 py-0.5 text-[10px] text-mute">{scene.app ? "AI Sync Workspace" : scene.url}</span>
      </div>
      <div className="relative flex h-36">
        <div className="w-28 shrink-0 space-y-1 border-r border-line bg-panel p-2">
          {scene.side.map((s, i) => (
            <div key={s} className={`rounded px-2 py-1 text-[10px] ${i === scene.active ? "bg-live/20 text-live" : "text-mute"}`}>{s}</div>
          ))}
        </div>
        <div className="relative flex-1 p-3">
          <div className="mb-2 h-2 w-24 rounded bg-panel2" />
          <div className="mb-3 h-2 w-40 rounded bg-panel2" />
          <motion.div className="inline-block rounded-md bg-live px-3 py-1.5 text-[11px] font-semibold text-[#0e1017]"
            animate={{ boxShadow: ["0 0 0 0 rgba(34,229,139,.6)", "0 0 0 8px rgba(34,229,139,0)"] }} transition={{ duration: 1.5, repeat: Infinity }}>
            {scene.block}
          </motion.div>
          <motion.div className="absolute text-ink drop-shadow" initial={{ left: "75%", top: "85%" }}
            animate={{ left: ["75%", "22%", "22%", "75%"], top: ["85%", "58%", "58%", "85%"], scale: [1, 1, 0.8, 1] }}
            transition={{ duration: 3.6, repeat: Infinity, times: [0, 0.45, 0.6, 1], ease: "easeInOut" }}>
            <MousePointer2 size={18} fill="currentColor" />
          </motion.div>
        </div>
      </div>
      <div className="border-t border-line px-3 py-1.5 text-[11px] text-mute">{scene.caption}</div>
    </div>
  );
}
