import { useState } from "react";
import { ClipboardPaste, Eye, EyeOff } from "lucide-react";
import { normalizeUrl, validateKey } from "../../services/config";
import { supabaseLinks } from "../../utils/external";
import { GuideVideo } from "../guide/GuideVideo";
import { LinkRow } from "../guide/LinkRow";
import { MockScreen } from "../guide/MockScreen";
import { StepList } from "../guide/StepList";

const input = "w-full rounded-lg border border-line bg-bg px-3 py-2 text-[13px] outline-none focus:border-live/60";
const pasteBtn = "hv flex shrink-0 items-center gap-1 rounded-lg border border-line px-2.5 text-[12px] text-mute hover:text-ink";

interface Props { url: string; keyValue: string; onUrl: (v: string) => void; onKey: (v: string) => void }

async function readClip(): Promise<string> {
  try { return (await navigator.clipboard.readText()).trim(); } catch { return ""; }
}

export function StepCredentials({ url, keyValue, onUrl, onKey }: Props) {
  const [show, setShow] = useState(false);
  const [note, setNote] = useState("");
  const urlBad = url.trim() !== "" && !normalizeUrl(url);
  const keyCheck = validateKey(keyValue);
  const L = supabaseLinks();
  const paste = async (set: (v: string) => void) => {
    const t = await readClip();
    if (t) { set(t); setNote(""); } else setNote("No pude leer el portapapeles. Pega con Ctrl+V dentro del cuadro.");
  };
  return (
    <div className="space-y-3 text-[13px]">
      <GuideVideo id="setup-3-claves" fallback={<MockScreen scene={{ url: "supabase.com/…/settings/api-keys", side: ["General", "API Keys", "Database"], active: 1, block: "Copiar clave", caption: "Copia la URL y la clave «anon / publishable»; pégalas aquí." }} />} />
      <LinkRow label="Abrir «API Keys» (clave anon / publishable)" url={L.apiKeys} />
      <LinkRow label="Abrir «Data API» (Project URL)" url={L.dataApi} />
      <StepList items={[
        { where: "web", body: <>Copia la <b>Project URL</b> (https://xxxx.supabase.co). Aquí pulsa <b>Pegar</b>.</> },
        { where: "web", body: <>Copia la clave <b>anon</b> o <b>publishable</b>. <b>Nunca</b> la secret / service_role. Aquí pulsa <b>Pegar</b>.</> },
      ]} />
      <div>
        <label className="mb-1 block text-[11px] text-mute">SUPABASE_URL</label>
        <div className="flex gap-2">
          <input className={input} value={url} onChange={(e) => onUrl(e.target.value)} placeholder="https://xxxxxxxx.supabase.co" spellCheck={false} />
          <button type="button" onClick={() => void paste(onUrl)} className={pasteBtn}><ClipboardPaste size={13} /> Pegar</button>
        </div>
        {urlBad && <div className="mt-1 text-[11px] text-red-400">Debe ser algo como https://xxxx.supabase.co</div>}
      </div>
      <div>
        <label className="mb-1 block text-[11px] text-mute">SUPABASE_ANON_KEY</label>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <input className={`${input} pr-9`} type={show ? "text" : "password"} value={keyValue} onChange={(e) => onKey(e.target.value)} spellCheck={false} placeholder="eyJ... o sb_publishable_..." />
            <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-2 top-2 text-mute hover:text-ink" aria-label="Mostrar u ocultar">
              {show ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
          <button type="button" onClick={() => void paste(onKey)} className={pasteBtn}><ClipboardPaste size={13} /> Pegar</button>
        </div>
        {keyCheck.message && <div className="mt-1 text-[11px] text-red-400">{keyCheck.message}</div>}
      </div>
      {note && <div className="text-[11px] text-mute">{note}</div>}
      <p className="text-[11px] text-mute">Se guardan solo en este equipo. No se suben a ningún sitio.</p>
    </div>
  );
}
