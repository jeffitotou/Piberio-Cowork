import { useState } from "react";
import { Check, Copy, ExternalLink } from "lucide-react";
import { copyText } from "../../utils/clipboard";
import { openUrl } from "../../utils/external";

/** Enlace exacto con botones "Abrir" y "Copiar". */
export function LinkRow({ label, url }: { label: string; url: string }) {
  const [ok, setOk] = useState(false);
  const copy = async () => { if (await copyText(url)) { setOk(true); setTimeout(() => setOk(false), 2000); } };
  return (
    <div className="flex items-center gap-2 rounded-lg border border-line bg-bg px-3 py-2">
      <div className="min-w-0 flex-1">
        <div className="text-[12px] font-medium">{label}</div>
        <div className="truncate text-[10.5px] text-mute">{url}</div>
      </div>
      <button onClick={() => void openUrl(url)} className="flex shrink-0 items-center gap-1 rounded-md bg-live px-2.5 py-1 text-[12px] font-semibold text-[#0e1017] hover:opacity-90"><ExternalLink size={12} /> Abrir</button>
      <button onClick={() => void copy()} className="hv flex shrink-0 items-center gap-1 rounded-md border border-line px-2.5 py-1 text-[12px] text-mute hover:text-ink">{ok ? <><Check size={12} /> Copiado</> : <><Copy size={12} /> Copiar</>}</button>
    </div>
  );
}
