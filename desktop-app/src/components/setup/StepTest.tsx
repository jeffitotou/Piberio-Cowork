import { Copy } from "lucide-react";
import schemaSql from "../../../../supabase/schema_v2.sql?raw";
import { copyText } from "../../utils/clipboard";
import { supabaseLinks } from "../../utils/external";
import type { CheckResult } from "../../services/setupCheck";
import { GuideVideo } from "../guide/GuideVideo";
import { LinkRow } from "../guide/LinkRow";
import { MockScreen } from "../guide/MockScreen";
import { CheckRow } from "./CheckRow";

interface Props { checks: CheckResult[]; running: boolean; onRun: () => void; allOk: boolean }

export function StepTest({ checks, running, onRun, allOk }: Props) {
  const failed = checks.some((c) => c.state === "fail");
  const sqlProblem = checks.some((c) => (c.id === "schema" || c.id === "tables" || c.id === "rt-pub") && c.state === "fail");
  const keyProblem = checks.find((c) => c.id === "conn")?.state === "fail";
  return (
    <div className="space-y-3 text-[13px]">
      <GuideVideo id="setup-4-probar" fallback={<MockScreen scene={{ url: "", app: true, side: ["Bienvenido", "Conexión"], active: 1, block: "Probar conexión", caption: "Si todo sale en verde, pulsa Continuar." }} />} />
      <button onClick={onRun} disabled={running} className="rounded-lg border border-line px-4 py-2 text-[13px] font-semibold hover:bg-white/5 disabled:opacity-40">
        {running ? "Probando..." : allOk || failed ? "Probar de nuevo" : "Probar conexión"}
      </button>
      <div className="rounded-xl border border-line bg-bg px-3 py-1.5">
        {checks.map((c) => <CheckRow key={c.id} c={c} />)}
      </div>
      {allOk && <p className="text-[12px] text-live">Todo listo. Pulsa Continuar.</p>}
      {sqlProblem && (
        <div className="space-y-2 rounded-xl border border-amber-400/30 bg-amber-400/10 p-3">
          <p className="text-[12px]">Falta ejecutar el SQL (o quedó a medias). Cópialo, ábrelo en el SQL Editor, pega y pulsa Run; luego «Probar de nuevo».</p>
          <button onClick={() => void copyText(schemaSql)} className="flex items-center gap-1.5 rounded-md bg-live px-3 py-1.5 text-[12px] font-semibold text-[#0e1017]"><Copy size={12} /> Copiar SQL</button>
          <LinkRow label="Abrir SQL Editor" url={supabaseLinks().sqlEditor} />
        </div>
      )}
      {keyProblem && <p className="text-[12px] text-mute">La conexión falló: vuelve al paso 3 y revisa que la URL y la clave <b>anon/publishable</b> estén completas.</p>}
    </div>
  );
}
