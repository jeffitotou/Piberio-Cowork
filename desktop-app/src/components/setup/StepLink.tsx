import { GuideVideo } from "../guide/GuideVideo";
import { LinkRow } from "../guide/LinkRow";
import { MockScreen } from "../guide/MockScreen";
import { StepList } from "../guide/StepList";
import { supabaseLinks } from "../../utils/external";

export const SUPABASE_NEW = supabaseLinks().newProject;

export function StepLink() {
  return (
    <div className="space-y-3 text-[13px]">
      <p className="text-mute">Tus mensajes se guardan en <b className="text-ink">tu propio</b> Supabase (gratis). Nadie más tiene acceso.</p>
      <GuideVideo id="setup-1-crear" fallback={<MockScreen scene={{ url: "supabase.com/dashboard/new", side: ["Proyectos", "Nuevo"], active: 1, block: "Create new project", caption: "Entra, pulsa «New project» y espera ~2 minutos." }} />} />
      <LinkRow label="1. Abrir Supabase (crear proyecto)" url={SUPABASE_NEW} />
      <StepList items={[
        { where: "web", body: <>Inicia sesión (con GitHub o con tu correo).</> },
        { where: "web", body: <>Pon un <b>nombre</b>, una <b>contraseña</b> de base de datos (guárdala) y la <b>región</b> más cercana. Pulsa <b>Create new project</b>.</> },
        { where: "web", body: <>Espera ~2 minutos hasta que el panel cargue. Luego vuelve aquí y pulsa <b>Siguiente</b>.</> },
      ]} />
    </div>
  );
}
