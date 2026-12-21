import { useState } from "react";
import { createMember, updateProfile } from "../services/members";
import { setMySlug, slugify } from "../services/identity";
import type { Member } from "../types";
import { MemberAvatar } from "./MemberAvatar";

const PALETTE = ["#ff7b54", "#4e8cff", "#22e58b", "#9d4edd", "#ffb26b", "#ff5ca8", "#10a37f", "#e5d322"];
const NEW = "__new__";
const input = "w-full rounded-lg border border-line bg-bg px-3 py-2 text-[13px] outline-none focus:border-live/60";
const primary = "rounded-lg px-4 py-2 text-[13px] font-semibold text-[#0e1017] disabled:opacity-30";
const grad = { background: "linear-gradient(135deg,#22e58b,#7dffc4)" };

interface Props {
  members: Member[];
  mode: "pick" | "edit";
  mySlug?: string | null;
  onSaved: (slug: string) => void;
  onCancel?: () => void;
}

/** pick: "¿quién eres?" (elegir miembro existente o crear uno). edit: cambiar mi nombre y color. */
export function ProfileForm({ members, mode, mySlug, onSaved, onCancel }: Props) {
  const mine = members.find((m) => m.slug === mySlug);
  const [sel, setSel] = useState<string>(mode === "edit" && mine ? mine.slug : members.length ? "" : NEW);
  const [name, setName] = useState(mine?.display_name ?? "");
  const [color, setColor] = useState(mine?.color ?? PALETTE[0]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const choose = (m: Member | null) => {
    if (m) { setSel(m.slug); setName(m.display_name); setColor(m.color); }
    else { setSel(NEW); setName(""); setColor(PALETTE[members.length % PALETTE.length]); }
  };

  const save = async () => {
    setBusy(true); setErr("");
    try {
      const display_name = name.trim();
      let slug = sel;
      if (sel === NEW) {
        slug = slugify(display_name, members.map((m) => m.slug));
        await createMember({ slug, display_name, color });
      } else {
        await updateProfile(sel, { display_name, color });
      }
      setMySlug(slug);
      onSaved(slug);
    } catch (e) { setErr((e as Error).message); setBusy(false); }
  };

  const showForm = sel !== "";
  return (
    <div>
      {mode === "pick" && (
        <>
          <p className="mb-3 text-[12px] text-mute">Elige quién eres en este equipo o crea tu perfil. Tu nombre y color se verán en todas las pantallas del equipo.</p>
          <div className="mb-3 flex flex-wrap gap-2">
            {members.map((m) => (
              <button key={m.id} onClick={() => choose(m)}
                className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-[12px] ${sel === m.slug ? "border-live/70 bg-white/10" : "border-line hover:bg-white/5"}`}>
                <MemberAvatar member={m} size={18} /> {m.display_name}
              </button>
            ))}
            <button onClick={() => choose(null)}
              className={`rounded-lg border border-dashed px-2.5 py-1.5 text-[12px] ${sel === NEW ? "border-live/70 text-ink" : "border-line text-mute hover:text-ink"}`}>
              + Soy una persona nueva
            </button>
          </div>
        </>
      )}
      {showForm && (
        <>
          <label className="mb-1 block text-[11px] text-mute">Tu nombre</label>
          <input className={`${input} mb-3`} value={name} maxLength={40} onChange={(e) => setName(e.target.value)} placeholder="Ej. Jeff" />
          <label className="mb-1 block text-[11px] text-mute">Tu color</label>
          <div className="mb-4 flex items-center gap-2">
            {PALETTE.map((c) => (
              <button key={c} onClick={() => setColor(c)} aria-label={c}
                className="h-6 w-6 rounded-full border-2" style={{ background: c, borderColor: color === c ? "#fff" : "transparent" }} />
            ))}
            <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="h-6 w-8 cursor-pointer rounded border-0 bg-transparent p-0" />
          </div>
          <div className="mb-4 flex items-center gap-2 text-[12px] text-mute">
            <MemberAvatar member={{ display_name: name || "?", color }} size={28} /> Así te verán los demás
          </div>
        </>
      )}
      {err && <div className="mb-3 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-[12px] text-red-300">{err}</div>}
      <div className="flex justify-end gap-2">
        {onCancel && <button onClick={onCancel} className="rounded-lg px-4 py-2 text-[13px] text-mute hover:text-ink">Cancelar</button>}
        <button onClick={save} disabled={busy || !showForm || !name.trim()} className={primary} style={grad}>
          {busy ? "Guardando..." : mode === "pick" ? "Entrar" : "Guardar"}
        </button>
      </div>
    </div>
  );
}
