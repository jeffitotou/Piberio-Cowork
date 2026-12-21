import { useState } from "react";
import { Check, Copy } from "lucide-react";
import schemaSql from "../../../../supabase/schema_v2.sql?raw";
import { copyText } from "../../utils/clipboard";
import { supabaseLinks } from "../../utils/external";
import { GuideVideo } from "../guide/GuideVideo";
import { LinkRow } from "../guide/LinkRow";
import { MockScreen } from "../guide/MockScreen";
import { StepList } from "../guide/StepList";

export function StepSql() {
  const [copied, setCopied] = useState(false);
  const copy = async () => { if (await copyText(schemaSql)) { setCopied(true); setTimeout(() => setCopied(false), 2500); } };
  return (
    <div className="space-y-3 text-[13px]">
      <p className="text-mute">Este SQL crea las tablas y permisos. Es seguro repetirlo: no borra nada.</p>
      <GuideVideo id="setup-2-sql" fallback={<MockScreen scene={{ url: "supabase.com/…/sql/new", side: ["Table Editor", "SQL Editor", "Auth"], active: 1, block: "Run", caption: "Pega el SQL (Ctrl+V) y pulsa Run." }} />} />
      <button onClick={copy} className="flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-[13px] font-semibold text-[#0e1017]" style={{ background: "linear-gradient(135deg,#22e58b,#7dffc4)" }}>
        {copied ? <><Check size={15} /> ¡Copiado! Ahora ve a Supabase</> : <><Copy size={15} /> 1. Copiar SQL listo</>}
      </button>
      <LinkRow label="2. Abrir el SQL Editor (nueva consulta)" url={supabaseLinks().sqlEditor} />
      <StepList items={[
        { where: "app", body: <>Pulsa <b>Copiar SQL listo</b> (arriba).</> },
        { where: "web", body: <>En el SQL Editor pega todo con <b>Ctrl+V</b> y pulsa <b>Run</b> (abajo a la derecha).</> },
        { where: "web", body: <>Debe terminar con una tabla resumen y sin errores en rojo.</> },
      ]} />
      <details className="text-[11.5px] text-mute">
        <summary className="cursor-pointer">Ver el SQL ({schemaSql.split("\n").length} líneas)</summary>
        <pre className="mt-2 max-h-40 overflow-auto rounded-lg border border-line bg-bg p-2 text-[10.5px]">{schemaSql}</pre>
      </details>
    </div>
  );
}
