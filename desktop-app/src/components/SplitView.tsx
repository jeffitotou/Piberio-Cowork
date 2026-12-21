import { useCallback, useRef, useState } from "react";
import { motion } from "framer-motion";
import type { Member, Message } from "../types";
import { updateSettings, useSettings } from "../services/settings";
import { MessageColumn } from "./MessageColumn";

interface Props {
  messages: Message[];
  projectId: string | null;
  me: Member;
  /** Colaboradores visibles, ya ordenados (fijados primero). */
  visible: Member[];
  working: Record<string, boolean>;
  onTogglePin: (m: Message) => void;
}

const SPRING = { type: "spring", stiffness: 260, damping: 32 } as const;

/**
 * Vista dividida escalable: 1 a N columnas. Con 2 se puede arrastrar el divisor o usar presets
 * (50/50, 70/30, 30/70, enfocar una); con 3 o más se reparte o se enfoca una columna.
 */
export function SplitView({ messages, projectId, me, visible, working, onTogglePin }: Props) {
  const { splitRatio, focus } = useSettings();
  const [drag, setDrag] = useState<number | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const dragging = drag !== null;

  const onDown = useCallback((e: React.PointerEvent) => {
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    setDrag(splitRatio);
  }, [splitRatio]);
  const onMove = useCallback((e: React.PointerEvent) => {
    if (drag === null || !box.current) return;
    const r = box.current.getBoundingClientRect();
    setDrag(Math.min(0.8, Math.max(0.2, (e.clientX - r.left) / r.width)));
  }, [drag]);
  const onUp = useCallback(() => {
    if (drag !== null) updateSettings({ splitRatio: drag });
    setDrag(null);
  }, [drag]);

  const col = (m: Member) => (
    <MessageColumn
      member={m}
      title={m.slug === me.slug ? "Tu espacio" : `Espacio de ${m.display_name}`}
      messages={messages}
      projectId={projectId}
      working={Boolean(working[m.slug])}
      onTogglePin={onTogglePin}
    />
  );

  if (visible.length === 2) {
    const [a, b] = visible;
    const f = focus === 0 || focus === 1 ? focus : null;
    const ratio = f === 0 ? 1 : f === 1 ? 0 : drag ?? splitRatio;
    return (
      <div ref={box} className={`flex h-full min-w-0 flex-1 overflow-hidden ${dragging ? "select-none" : ""}`}>
        <motion.div initial={false} animate={{ width: `${ratio * 100}%` }} transition={dragging ? { duration: 0 } : SPRING} className="min-w-0 shrink-0 overflow-hidden">{col(a)}</motion.div>
        <div
          onPointerDown={f === null ? onDown : undefined}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onDoubleClick={() => updateSettings({ splitRatio: 0.5, focus: null })}
          title="Arrastra para redimensionar (doble clic: 50/50)"
          className={`relative shrink-0 cursor-col-resize bg-line transition-[width,background-color] duration-200 hover:bg-live/60 ${f === null ? "w-1.5" : "w-0"}`}
          style={dragging ? { background: "#22e58b" } : undefined}
        />
        <motion.div initial={false} animate={{ width: `${(1 - ratio) * 100}%` }} transition={dragging ? { duration: 0 } : SPRING} className="min-w-0 shrink-0 overflow-hidden">{col(b)}</motion.div>
      </div>
    );
  }

  return (
    <div className="flex h-full min-w-0 flex-1 overflow-x-auto">
      {visible.map((m, i) => {
        const focused = focus === i;
        const others = focus !== null && !focused;
        return (
          <motion.div
            key={m.slug}
            initial={false}
            animate={{ flexGrow: focused ? 4 : 1 }}
            transition={SPRING}
            className={`h-full flex-1 basis-0 ${i > 0 ? "border-l border-line" : ""}`}
            style={{ minWidth: others ? 220 : focused && visible.length > 1 ? 420 : 320 }}
          >
            {col(m)}
          </motion.div>
        );
      })}
    </div>
  );
}
