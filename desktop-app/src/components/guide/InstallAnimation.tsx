import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { MousePointer2 } from "lucide-react";
import { useSettings } from "../../services/settings";

const STEPS = [
  { title: "1. Abre el menú del navegador", text: "Pulsa ⋯ o ⋮, arriba a la derecha." },
  { title: "2. Elige «Instalar como aplicación»", text: "Está en Aplicaciones o en Guardar y compartir." },
  { title: "3. Listo: ventana propia e icono", text: "Aparece en la barra de tareas y en Inicio." },
];
const CURSOR = [{ x: 228, y: 14 }, { x: 150, y: 70 }, { x: 150, y: 120 }];

/** Mini secuencia animada: menú → opción de instalar → ventana + icono en la barra de tareas. */
export function InstallAnimation({ site, color }: { site: string; color: string }) {
  const { reduceMotion } = useSettings();
  const [step, setStep] = useState(0);
  const [auto, setAuto] = useState(true);
  useEffect(() => {
    if (!auto || reduceMotion) return;
    const t = setTimeout(() => setStep((s) => (s + 1) % STEPS.length), 2600);
    return () => clearTimeout(t);
  }, [step, auto, reduceMotion]);
  const go = (i: number) => { setAuto(false); setStep(i); };

  return (
    <div className="rounded-xl border border-line bg-bg p-3">
      <div className="relative h-[150px] overflow-hidden rounded-lg border border-line bg-panel">
        {step < 2 ? (
          <>
            <div className="flex items-center gap-1.5 border-b border-line bg-panel2 px-2 py-1">
              {["#ff5c6c", "#ffb26b", "#22e58b"].map((c) => <span key={c} className="h-1.5 w-1.5 rounded-full" style={{ background: c }} />)}
              <span className="ml-1 flex-1 truncate rounded bg-bg px-2 py-0.5 text-[9px] text-mute">{site}</span>
              <motion.span className="rounded px-1.5 text-[12px] font-bold" animate={{ background: step === 0 ? color : "transparent", color: step === 0 ? "#fff" : "inherit" }}>⋯</motion.span>
            </div>
            <AnimatePresence>
              {step >= 0 && (
                <motion.div key="menu" className="absolute right-3 top-8 w-44 rounded-lg border border-line bg-panel2 p-1 text-[10.5px] shadow-lg"
                  initial={{ opacity: 0, y: -6 }} animate={{ opacity: step >= 1 ? 1 : 0, y: step >= 1 ? 0 : -6 }}>
                  <div className="px-2 py-1 text-mute">Nueva pestaña</div>
                  <div className="px-2 py-1 text-mute">Aplicaciones ›</div>
                  <motion.div className="rounded px-2 py-1 font-semibold" animate={{ background: step === 1 ? color : "transparent", color: step === 1 ? "#fff" : "inherit" }}>Instalar como aplicación</motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </>
        ) : (
          <motion.div className="absolute inset-3 bottom-8 rounded-lg border bg-bg" style={{ borderColor: color }} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
            <div className="flex items-center gap-1.5 border-b border-line px-2 py-1 text-[10px] font-semibold" style={{ color }}>● {site}</div>
            <div className="p-2 text-[10px] text-mute">Tu IA, en su propia ventana.</div>
          </motion.div>
        )}
        <div className="absolute inset-x-0 bottom-0 flex h-6 items-center justify-center gap-1.5 border-t border-line bg-panel2">
          {[0, 1, 2].map((i) => <span key={i} className="h-3 w-3 rounded bg-line" />)}
          <motion.span className="h-3 w-3 rounded" style={{ background: color }} animate={{ scale: step === 2 ? [0, 1.4, 1] : 0, opacity: step === 2 ? 1 : 0 }} transition={{ duration: 0.6 }} />
        </div>
        {!reduceMotion && step < 2 && (
          <motion.div className="pointer-events-none absolute left-0 top-0 text-ink" animate={CURSOR[step]} transition={{ type: "spring", stiffness: 90, damping: 16 }}><MousePointer2 size={16} fill="currentColor" /></motion.div>
        )}
      </div>
      <div className="mt-2 flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <div className="text-[12.5px] font-semibold">{STEPS[step].title}</div>
          <div className="text-[11.5px] text-mute">{STEPS[step].text}</div>
        </div>
        <div className="flex gap-1.5">
          {STEPS.map((_, i) => <button key={i} onClick={() => go(i)} aria-label={`Paso ${i + 1}`} className="h-2 w-2 rounded-full" style={{ background: i === step ? color : "var(--line, #888)", opacity: i === step ? 1 : 0.5 }} />)}
        </div>
      </div>
    </div>
  );
}
