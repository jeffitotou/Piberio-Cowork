import { useEffect, useRef, useState } from "react";
import { Check, Pin, PinOff, Users } from "lucide-react";
import type { Member } from "../types";
import { MemberAvatar } from "./MemberAvatar";

interface Props {
  members: Member[];
  mySlug: string;
  visible: string[];
  pinned: string[];
  onToggle: (slug: string) => void;
  onTogglePin: (slug: string) => void;
  onShowAll: () => void;
}

/** Botón con menú: elige qué colaboradores se ven y fija (📌) los que no deben ocultarse. */
export function MemberPicker({ members, mySlug, visible, pinned, onToggle, onTogglePin, onShowAll }: Props) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const h = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [open]);

  return (
    <div ref={box} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[12px] text-mute transition-colors hover:bg-white/10 hover:text-ink"
        title="Elegir qué colaboradores se ven"
      >
        <Users size={15} /> {visible.length}/{members.length}
      </button>
      {open && (
        <div className="absolute right-0 top-full z-30 mt-1 w-64 rounded-xl border border-line bg-panel p-1.5 shadow-xl">
          <div className="px-2 pb-1 pt-1 text-[11px] text-mute">Ver en pantalla (📌 = fijar)</div>
          <div className="max-h-72 overflow-y-auto">
            {members.map((m) => {
              const on = visible.includes(m.slug);
              const pin = pinned.includes(m.slug);
              return (
                <div key={m.slug} className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-white/5">
                  <button onClick={() => onToggle(m.slug)} className="flex min-w-0 flex-1 items-center gap-2 text-left text-[13px]">
                    <MemberAvatar member={m} size={20} />
                    <span className="truncate">{m.display_name}{m.slug === mySlug ? " (tú)" : ""}</span>
                    {on && <Check size={14} className="ml-auto shrink-0 text-live" />}
                  </button>
                  <button
                    onClick={() => onTogglePin(m.slug)}
                    title={pin ? "Quitar fijado" : "Fijar (siempre visible)"}
                    className={`shrink-0 rounded p-1 hover:bg-white/10 ${pin ? "text-live" : "text-mute"}`}
                  >
                    {pin ? <Pin size={13} /> : <PinOff size={13} />}
                  </button>
                </div>
              );
            })}
          </div>
          <button onClick={onShowAll} className="mt-1 w-full rounded-lg px-2 py-1.5 text-left text-[12px] text-mute hover:bg-white/5 hover:text-ink">
            Mostrar a todos
          </button>
        </div>
      )}
    </div>
  );
}
