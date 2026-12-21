import { useState } from "react";
import { motion } from "framer-motion";
import { Check, Copy, Loader2, ShieldAlert, X } from "lucide-react";
import sql from "../../../supabase/migration_delete_projects.sql?raw";
import { copyText } from "../utils/clipboard";
import { supabaseLinks } from "../utils/external";
import { GuideVideo } from "./guide/GuideVideo";
import { LinkRow } from "./guide/LinkRow";
import { MockScreen } from "./guide/MockScreen";
import { StepList } from "./guide/StepList";

interface Props { projectName: string; onRetry: () => Promise<void>; onClose: () => void }

/** Aparece cuando Supabase no deja borrar: da el SQL listo, el enlace exacto y reintenta. */
export function DeleteGuideDialog({ projectName, onRetry, onClose }: Props) {
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const copy = async () => { if (await copyText(sql)) { setCopied(true); setTimeout(() => setCopied(false), 2500); } };
  const retry = async () => {
    setBusy(true); setErr("");
    try { await onRetry(); onClose(); } catch (e) {
      setErr((e as Error).name === "NoDeletePermission" ? "Todavía no hay permiso. Revisa que el SQL se ejecutó sin errores (Run) y prueba otra vez." : (e as Error).message);
      setBusy(false);
    }
  };
  return (
    <motion.div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => !busy && onClose()}>
      <motion.div className="max-h-full w-[520px] overflow-y-auto rounded-2xl border border-line bg-panel p-6" initial={{ opacity: 0, y: 12, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8 }} onClick={(e) => e.stopPropagation()}>
        <div className="mb-3 flex items-start gap-3">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-amber-400/15 text-amber-300"><ShieldAlert size={18} /></div>
          <div className="min-w-0 flex-1">
            <h2 className="text-base font-semibold">Falta un permiso para borrar {projectName}</h2>
            <p className="mt-1 text-[12.5px] text-mute">Se da una sola vez en tu Supabase. Son 3 pasos, y no se pierde nada.</p>
          </div>
          <button onClick={onClose} className="hv rounded-md p-1 text-mute" aria-label="Cerrar"><X size={16} /></button>
        </div>
        <div className="space-y-3">
          <GuideVideo id="borrar-proyectos" fallback={<MockScreen scene={{ url: "supabase.com/…/sql/new", side: ["Table Editor", "SQL Editor"], active: 1, block: "Run", caption: "Pega el SQL en el editor y pulsa Run." }} />} />
          <button onClick={() => void copy()} className="flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-[13px] font-semibold text-[#0e1017]" style={{ background: "linear-gradient(135deg,#22e58b,#7dffc4)" }}>
            {copied ? <><Check size={15} /> ¡Copiado!</> : <><Copy size={15} /> Copiar SQL listo</>}
          </button>
          <LinkRow label="Abrir el SQL Editor de tu proyecto" url={supabaseLinks().sqlEditor} />
          <StepList items={[
            { where: "app", body: <>Pulsa <b>Copiar SQL listo</b>.</> },
            { where: "web", body: <>Abre el SQL Editor, pega con <b>Ctrl+V</b> y pulsa <b>Run</b>.</> },
            { where: "app", body: <>Vuelve aquí y pulsa <b>Ya lo hice, borrar</b>.</> },
          ]} />
          <details className="text-[11.5px] text-mute"><summary className="cursor-pointer">Ver el SQL</summary><pre className="mt-2 max-h-36 overflow-auto rounded-lg border border-line bg-bg p-2 text-[10.5px]">{sql}</pre></details>
          {err && <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-[12px] text-red-400">{err}</div>}
          <div className="flex justify-end gap-2">
            <button onClick={onClose} disabled={busy} className="hv rounded-lg px-3.5 py-1.5 text-[13px] text-mute hover:text-ink">Cancelar</button>
            <button onClick={() => void retry()} disabled={busy} className="flex items-center gap-1.5 rounded-lg bg-red-500 px-3.5 py-1.5 text-[13px] font-semibold text-white hover:bg-red-400 disabled:opacity-60">
              {busy && <Loader2 size={13} className="animate-spin" />} Ya lo hice, borrar
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
