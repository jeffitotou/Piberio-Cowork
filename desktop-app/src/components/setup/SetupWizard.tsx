import { useState } from "react";
import { normalizeUrl, saveConfig, validateKey } from "../../services/config";
import { resetClient } from "../../services/supabase";
import { INITIAL_CHECKS, runSetupCheck, type CheckResult } from "../../services/setupCheck";
import { StepLink } from "./StepLink";
import { StepSql } from "./StepSql";
import { StepCredentials } from "./StepCredentials";
import { StepTest } from "./StepTest";

const TITLES = ["Crea tu Supabase", "Copia el SQL", "Pega tus claves", "Prueba la conexión"];
const SUB = ["Hazlo en la página web", "Web + app", "Web + app", "Dentro de la app"];

export function SetupWizard({ onDone }: { onDone: () => void }) {
  const [step, setStep] = useState(0);
  const [url, setUrl] = useState("");
  const [key, setKey] = useState("");
  const [checks, setChecks] = useState<CheckResult[]>(INITIAL_CHECKS);
  const [running, setRunning] = useState(false);
  const [allOk, setAllOk] = useState(false);

  const cleanUrl = normalizeUrl(url);
  const keyOk = validateKey(key).ok;
  const canNext = step === 2 ? Boolean(cleanUrl) && keyOk : step === 3 ? allOk : true;

  const run = async () => {
    if (!cleanUrl) return;
    setRunning(true); setAllOk(false);
    setAllOk(await runSetupCheck(cleanUrl, key.trim(), setChecks));
    setRunning(false);
  };

  const next = () => {
    if (step < 3) { setStep(step + 1); return; }
    saveConfig({ url: cleanUrl!, key: key.trim() });
    resetClient();
    onDone();
  };

  return (
    <div className="grid h-full place-items-center overflow-y-auto py-6">
      <div className="w-[560px] rounded-2xl border border-line bg-panel p-6">
        <div className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-live">Bienvenido · paso {step + 1} de 4</div>
        <h1 className="mb-0.5 text-lg font-semibold">{TITLES[step]}</h1>
        <div className="mb-3 text-[12px] text-mute">{SUB[step]}</div>
        <div className="mb-5 flex gap-1.5">
          {TITLES.map((_, i) => <div key={i} className="h-1 flex-1 rounded-full" style={{ background: i <= step ? "#22e58b" : "#262b3d" }} />)}
        </div>

        {step === 0 && <StepLink />}
        {step === 1 && <StepSql />}
        {step === 2 && <StepCredentials url={url} keyValue={key} onUrl={setUrl} onKey={setKey} />}
        {step === 3 && <StepTest checks={checks} running={running} onRun={() => void run()} allOk={allOk} />}

        <div className="mt-6 flex justify-between">
          <button onClick={() => setStep(step - 1)} disabled={step === 0 || running} className="rounded-lg px-4 py-2 text-[13px] text-mute hover:text-ink disabled:opacity-0">Atrás</button>
          <button onClick={next} disabled={!canNext || running} className="rounded-lg px-5 py-2 text-[13px] font-semibold text-[#0e1017] disabled:opacity-30" style={{ background: "linear-gradient(135deg,#22e58b,#7dffc4)" }}>
            {step === 3 ? "Continuar" : "Siguiente"}
          </button>
        </div>
      </div>
    </div>
  );
}
