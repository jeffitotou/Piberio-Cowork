import type { Member } from "../types";
import { ProfileForm } from "./ProfileForm";

/** Pantalla completa "¿Quién eres?" cuando este PC aún no tiene perfil. */
export function ProfileGate({ members, onDone }: { members: Member[]; onDone: (slug: string) => void }) {
  return (
    <div className="grid h-full place-items-center">
      <div className="w-[460px] rounded-2xl border border-line bg-panel p-6">
        <div className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-live">Último paso</div>
        <h1 className="mb-3 text-lg font-semibold">Tu perfil</h1>
        <ProfileForm members={members} mode="pick" onSaved={onDone} />
      </div>
    </div>
  );
}
