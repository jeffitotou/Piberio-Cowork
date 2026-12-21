import type { ReactNode } from "react";
import { motion } from "framer-motion";

export type Where = "web" | "app";
const TAG = { web: { t: "En la web", c: "#4e8cff" }, app: { t: "En la app", c: "#22e58b" } } as const;

/** Lista numerada; cada paso indica si se hace en la página web o dentro de la app. */
export function StepList({ items }: { items: { where: Where; body: ReactNode }[] }) {
  return (
    <ol className="space-y-2">
      {items.map((it, i) => (
        <motion.li key={i} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.06 }} className="flex items-start gap-2.5 text-[13px]">
          <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-panel2 text-[11px] font-semibold">{i + 1}</span>
          <div className="min-w-0 flex-1 leading-relaxed">
            <span className="mr-1.5 rounded px-1.5 py-px text-[10px] font-semibold uppercase" style={{ background: `${TAG[it.where].c}22`, color: TAG[it.where].c }}>{TAG[it.where].t}</span>
            {it.body}
          </div>
        </motion.li>
      ))}
    </ol>
  );
}
