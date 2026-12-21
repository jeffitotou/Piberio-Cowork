import { motion } from "framer-motion";
import type { Member } from "../types";
import { updateSettings, useSettings } from "../services/settings";
import { MemberAvatar } from "./MemberAvatar";

/** Mini dibujo de un reparto de columnas (anchos en %, 0 = oculta). */
function Mini({ widths, active }: { widths: number[]; active: boolean }) {
  return (
    <span className="flex h-4 w-6 gap-[2px]">
      {widths.map((w, i) => (
        <span key={i} className="rounded-[2px] transition-colors" style={{ width: `${w}%`, background: active ? "#22e58b" : "currentColor", opacity: w === 0 ? 0 : active ? 1 : 0.55 }} />
      ))}
    </span>
  );
}

const PRESETS2 = [
  { id: "50", label: "50 / 50", ratio: 0.5, focus: null, w: [48, 48] },
  { id: "70", label: "70 / 30", ratio: 0.7, focus: null, w: [66, 30] },
  { id: "30", label: "30 / 70", ratio: 0.3, focus: null, w: [30, 66] },
  { id: "f0", label: "Enfocar izquierda", ratio: null, focus: 0, w: [96, 0] },
  { id: "f1", label: "Enfocar derecha", ratio: null, focus: 1, w: [0, 96] },
] as const;

/** Presets de tamaño de las ventanas de chat (se recuerdan en local). */
export function LayoutControl({ visible }: { visible: Member[] }) {
  const s = useSettings();
  if (visible.length < 2) return null;
  const btn = "hv relative flex items-center rounded-md px-1.5 py-1 text-mute hover:text-ink";

  if (visible.length === 2) {
    const cur = (p: (typeof PRESETS2)[number]) =>
      p.focus !== null ? s.focus === p.focus : s.focus === null && Math.abs(s.splitRatio - (p.ratio as number)) < 0.02;
    return (
      <div className="flex items-center gap-0.5 rounded-lg bg-panel2 p-0.5" role="group" aria-label="Tamaño de las ventanas">
        {PRESETS2.map((p) => (
          <button key={p.id} title={p.label} className={btn}
            onClick={() => updateSettings({ focus: p.focus, ...(p.ratio !== null ? { splitRatio: p.ratio } : {}) })}>
            {cur(p) && <motion.span layoutId="layout-active" className="absolute inset-0 rounded-md bg-panel" transition={{ type: "spring", stiffness: 500, damping: 36 }} />}
            <span className="relative"><Mini widths={[...p.w]} active={cur(p)} /></span>
          </button>
        ))}
      </div>
    );
  }

  return (
    <div className="flex items-center gap-0.5 rounded-lg bg-panel2 p-0.5" role="group" aria-label="Tamaño de las ventanas">
      <button title="Iguales" className={btn} onClick={() => updateSettings({ focus: null })}>
        {s.focus === null && <motion.span layoutId="layout-active" className="absolute inset-0 rounded-md bg-panel" transition={{ type: "spring", stiffness: 500, damping: 36 }} />}
        <span className="relative"><Mini widths={visible.map(() => Math.floor(96 / visible.length))} active={s.focus === null} /></span>
      </button>
      {visible.map((m, i) => (
        <button key={m.slug} title={`Enfocar a ${m.display_name}`} className={btn} onClick={() => updateSettings({ focus: i })}>
          {s.focus === i && <motion.span layoutId="layout-active" className="absolute inset-0 rounded-md bg-panel" transition={{ type: "spring", stiffness: 500, damping: 36 }} />}
          <span className="relative"><MemberAvatar member={m} size={16} /></span>
        </button>
      ))}
    </div>
  );
}
