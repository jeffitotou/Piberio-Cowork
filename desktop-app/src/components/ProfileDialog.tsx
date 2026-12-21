import { clearMySlug } from "../services/identity";
import { clearConfig } from "../services/config";
import type { Member } from "../types";
import { ProfileForm } from "./ProfileForm";

interface Props { members: Member[]; mySlug: string; onClose: () => void }

export function ProfileDialog({ members, mySlug, onClose }: Props) {
  const reconfigure = () => {
    if (!confirm("Esto borra la conexión guardada en este PC (no toca tus datos en Supabase). ¿Continuar?")) return;
    clearConfig(); clearMySlug(); location.reload();
  };
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/60" onClick={onClose}>
      <div className="w-[400px] rounded-2xl border border-line bg-panel p-6" onClick={(e) => e.stopPropagation()}>
        <h2 className="mb-4 text-base font-semibold">Mi perfil</h2>
        <ProfileForm members={members} mode="edit" mySlug={mySlug} onSaved={onClose} onCancel={onClose} />
        <button onClick={reconfigure} className="mt-4 text-[11px] text-mute underline hover:text-ink">Cambiar de proyecto Supabase</button>
      </div>
    </div>
  );
}
