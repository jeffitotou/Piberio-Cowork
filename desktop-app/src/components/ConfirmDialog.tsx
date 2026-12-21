import { useState } from "react";
import { motion } from "framer-motion";
import { Loader2, Trash2 } from "lucide-react";

interface Props {
  title: string;
  body: string;
  confirmLabel: string;
  onConfirm: () => Promise<void>;
  onClose: () => void;
}

/** Confirmación para acciones destructivas. Muestra el error si falla. */
export function ConfirmDialog({ title, body, confirmLabel, onConfirm, onClose }: Props) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const go = async () => {
    setBusy(true); setErr("");
    try { await onConfirm(); onClose(); } catch (e) { setErr((e as Error).message); setBusy(false); }
  };
  return (
    <motion.div className="fixed inset-0 z-50 grid place-items-center bg-black/60" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => !busy && onClose()}>
      <motion.div
        className="w-[420px] rounded-2xl border border-line bg-panel p-6"
        initial={{ opacity: 0, y: 12, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8, scale: 0.98 }}
        transition={{ type: "spring", stiffness: 420, damping: 32 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 grid h-10 w-10 place-items-center rounded-full bg-red-500/15 text-red-400"><Trash2 size={18} /></div>
        <h2 className="text-base font-semibold">{title}</h2>
        <p className="mt-1.5 text-[13px] leading-relaxed text-mute">{body}</p>
        {err && <div className="mt-3 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-[12px] text-red-400">{err}</div>}
        <div className="mt-5 flex justify-end gap-2">
          <button onClick={onClose} disabled={busy} className="hv rounded-lg px-3.5 py-1.5 text-[13px] text-mute hover:text-ink">Cancelar</button>
          <button onClick={go} disabled={busy} className="flex items-center gap-1.5 rounded-lg bg-red-500 px-3.5 py-1.5 text-[13px] font-semibold text-white transition-colors hover:bg-red-400 disabled:opacity-60">
            {busy && <Loader2 size={13} className="animate-spin" />} {confirmLabel}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
