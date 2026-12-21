import { motion } from "framer-motion";
import { AlertTriangle, DownloadCloud, Loader2, Sparkles } from "lucide-react";
import { MarkdownView } from "./MarkdownView";
import { closeUpdateDialog, installUpdate, useUpdater } from "../services/updater";

/** Ventana "Actualización disponible": notas de la versión + botón para instalar. */
export function UpdateDialog({ current }: { current: string }) {
  const u = useUpdater();
  const busy = u.status === "downloading" || u.status === "installing";
  const pct = Math.round(u.progress * 100);
  return (
    <motion.div className="fixed inset-0 z-50 grid place-items-center bg-black/60" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={closeUpdateDialog}>
      <motion.div
        className="w-[480px] max-w-[92vw] rounded-2xl border border-line bg-panel p-6"
        initial={{ opacity: 0, y: 14, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8, scale: 0.98 }}
        transition={{ type: "spring", stiffness: 420, damping: 32 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 grid h-10 w-10 place-items-center rounded-full bg-live/15 text-live"><Sparkles size={18} /></div>
        <h2 className="text-base font-semibold">Actualización disponible</h2>
        <p className="mt-0.5 text-[12px] text-mute">Versión {u.version} <span className="opacity-60">(tienes la {current})</span></p>

        <div className="mt-4 max-h-[260px] overflow-y-auto rounded-xl border border-line bg-bg/40 p-3 text-[13px]">
          <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-mute">Qué hay de nuevo</div>
          {u.notes.trim() ? <MarkdownView text={u.notes} /> : <p className="text-mute">Mejoras y correcciones.</p>}
        </div>

        {busy && (
          <div className="mt-4">
            <div className="h-2 overflow-hidden rounded-full bg-panel2">
              <motion.div className="h-full rounded-full bg-live" animate={{ width: u.status === "installing" || !pct ? (u.status === "installing" ? "100%" : "8%") : `${pct}%` }} transition={{ ease: "easeOut", duration: 0.25 }} />
            </div>
            <p className="mt-1.5 text-[11px] text-mute">{u.status === "installing" ? "Instalando y reiniciando…" : pct ? `Descargando… ${pct}%` : "Descargando…"}</p>
          </div>
        )}
        {u.status === "error" && (
          <div className="mt-4 flex gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-[12px] text-red-400">
            <AlertTriangle size={14} className="mt-0.5 shrink-0" /> <span>No se pudo actualizar: {u.error}</span>
          </div>
        )}

        <div className="mt-5 flex justify-end gap-2">
          <button onClick={closeUpdateDialog} disabled={busy} className="hv rounded-lg px-3.5 py-1.5 text-[13px] text-mute hover:text-ink disabled:opacity-40">Más tarde</button>
          <button onClick={() => void installUpdate()} disabled={busy} className="flex items-center gap-1.5 rounded-lg bg-live px-3.5 py-1.5 text-[13px] font-semibold text-black transition-opacity hover:opacity-90 disabled:opacity-60">
            {busy ? <Loader2 size={13} className="animate-spin" /> : <DownloadCloud size={14} />} {u.status === "error" ? "Reintentar" : "Instalar y reiniciar"}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
