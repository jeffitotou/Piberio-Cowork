import { useState } from "react";
import { motion } from "framer-motion";
import { AppWindow, ExternalLink, Plus, Trash2, X } from "lucide-react";
import { AiIcon } from "./AiIcon";
import { GuideVideo } from "./guide/GuideVideo";
import { LinkRow } from "./guide/LinkRow";
import { MockScreen } from "./guide/MockScreen";
import { InstallAnimation } from "./guide/InstallAnimation";
import { aiColor } from "../utils/aiSources";
import { StepList } from "./guide/StepList";
import { isTauri, openAiWindow, openUrl } from "../utils/external";

interface Site { id: string; name: string; url: string; icon: string; custom?: boolean; color?: string }
const SWATCH = ["#ff7b54", "#4e8cff", "#10a37f", "#9d4edd", "#ff5ca8", "#2ec4d6", "#c0d84a", "#ffb26b"];
function SiteIcon({ s, size = 28 }: { s: Site; size?: number }) {
  const [bad, setBad] = useState(false);
  const c = colorOf(s);
  const box = { width: size + 12, height: size + 12, background: `${c}22`, border: `1px solid ${c}55` };
  return (
    <span className="grid shrink-0 place-items-center rounded-xl" style={box}>
      {!s.custom ? <AiIcon src={s.icon} size={size} /> : bad ? (
        <span className="font-bold" style={{ color: c, fontSize: size * 0.7 }}>{(s.name[0] || "?").toUpperCase()}</span>
      ) : (
        <img src={new URL("/favicon.ico", s.url).href} width={size} height={size} alt="" onError={() => setBad(true)} className="rounded" />
      )}
    </span>
  );
}
const colorOf = (s: Site) => s.color ?? aiColor(s.icon);
const BUILTIN: Site[] = [
  { id: "claude", name: "Claude", url: "https://claude.ai/", icon: "claude" },
  { id: "gemini", name: "Gemini", url: "https://gemini.google.com/app", icon: "gemini" },
  { id: "chatgpt", name: "ChatGPT", url: "https://chatgpt.com/", icon: "chatgpt" },
  { id: "deepseek", name: "DeepSeek", url: "https://chat.deepseek.com/", icon: "deepseek" },
];
const LS = "aisync.customAis";
const load = (): Site[] => { try { return JSON.parse(localStorage.getItem(LS) || "[]"); } catch { return []; } };

const BROWSERS = [
  { name: "Microsoft Edge", steps: "Abre el sitio → menú ⋯ (arriba a la derecha) → Aplicaciones → «Instalar este sitio como una aplicación»." },
  { name: "Google Chrome", steps: "Abre el sitio → menú ⋮ → «Transmitir, guardar y compartir» → «Instalar página como aplicación…» (o el icono de instalar en la barra de direcciones)." },
  { name: "Brave", steps: "Abre el sitio → menú ☰ → «Guardar y compartir» → «Instalar [sitio]…» (o el icono de instalar en la barra de direcciones)." },
];

export function AiHubDialog({ onClose }: { onClose: () => void }) {
  const [custom, setCustom] = useState<Site[]>(load);
  const [guide, setGuide] = useState<Site | null>(null);
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [err, setErr] = useState("");
  const [pick, setPick] = useState(SWATCH[0]);
  const [showAdd, setShowAdd] = useState(false);
  const desktop = isTauri();
  const sites = [...BUILTIN, ...custom];

  const save = (list: Site[]) => { setCustom(list); localStorage.setItem(LS, JSON.stringify(list)); };
  const add = () => {
    const t = url.trim();
    let u: URL;
    try { u = new URL(/^https?:\/\//i.test(t) ? t : `https://${t}`); } catch { setErr("Escribe una dirección válida, p. ej. https://miia.com"); return; }
    if (u.protocol !== "https:" || !name.trim()) { setErr("Pon un nombre y una dirección https."); return; }
    save([...custom, { id: `c${Date.now()}`, name: name.trim(), url: u.href, icon: "", custom: true, color: pick }]);
    setName(""); setUrl(""); setErr("");
  };
  const openWin = async (s: Site) => {
    setErr("");
    try { await openAiWindow(s.id, s.name, s.url); }
    catch (e) { setErr(`No se pudo abrir la ventana (${String(e)}). Usa «Instalar como app».`); }
  };

  return (
    <motion.div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.div className="max-h-full w-[640px] overflow-y-auto rounded-2xl border border-line bg-panel p-6" initial={{ opacity: 0, y: 12, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8 }} onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center gap-2">
          <h2 className="flex-1 text-base font-semibold">Mis IAs</h2>
          <button onClick={onClose} className="hv rounded-md p-1 text-mute" aria-label="Cerrar"><X size={16} /></button>
        </div>

        <div className="mb-4 rounded-xl border border-line bg-bg/50 p-3 text-[12px] leading-relaxed text-mute">
          <b className="text-ink">Dos formas, dilo claro:</b><br />
          <b className="text-live">Instalar como app (Chrome/Edge/Brave)</b>: recomendada. La IA tiene su ventana y su icono, y <b>la extensión sí sincroniza</b> sus chats con tu equipo.<br />
          <b className="text-ink">Ventana dentro de esta app</b>: cómoda y con sesión guardada, pero <b>la extensión no funciona ahí</b> (no se sincroniza) y algunos sitios, como el inicio de sesión con Google, pueden rechazarla. Si pasa, entra con correo o usa «Instalar como app».
        </div>

        <div className="grid grid-cols-2 gap-3">
          {sites.map((s) => (
            <motion.div key={s.id} layout whileHover={{ y: -2 }} className="rounded-xl border border-line bg-bg p-3" style={{ borderTop: `3px solid ${colorOf(s)}`, background: `linear-gradient(180deg, ${colorOf(s)}14, transparent 60%)` }}>
              <div className="mb-2 flex items-center gap-2">
                <SiteIcon s={s} />
                <span className="flex-1 truncate text-[13px] font-semibold">{s.name}</span>
                {s.custom && <button onClick={() => save(custom.filter((c) => c.id !== s.id))} className="text-mute hover:text-red-400" title="Quitar"><Trash2 size={13} /></button>}
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button onClick={() => setGuide(s)} className="flex items-center gap-1 rounded-md px-2.5 py-1 text-[12px] font-semibold text-white" style={{ background: colorOf(s) }}><AppWindow size={12} /> Instalar como app</button>
                {desktop && <button onClick={() => void openWin(s)} className="hv flex items-center gap-1 rounded-md border border-line px-2.5 py-1 text-[12px] text-mute hover:text-ink"><ExternalLink size={12} /> Ventana aquí</button>}
                <button onClick={() => void openUrl(s.url)} className="hv rounded-md border border-line px-2.5 py-1 text-[12px] text-mute hover:text-ink">Navegador</button>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="mt-3 rounded-xl border border-dashed border-line p-3">
          <button onClick={() => setShowAdd((v) => !v)} className="flex w-full items-center gap-1.5 text-[12px] font-semibold"><Plus size={13} /> Añadir otra IA o sitio</button>
          {showAdd && (
            <div className="mt-2 space-y-2">
              <p className="text-[11.5px] text-mute">Escribe el nombre y la dirección de la IA (p. ej. Perplexity, https://perplexity.ai), elige su color y pulsa Añadir. Aparecerá aquí como una tarjeta más y podrás instalarla como app igual que las demás.</p>
              <div className="flex gap-2">
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nombre" className="w-32 rounded-lg border border-line bg-bg px-2.5 py-1.5 text-[12.5px] outline-none focus:border-live/60" />
                <input value={url} onChange={(e) => setUrl(e.target.value)} onKeyDown={(e) => e.key === "Enter" && add()} placeholder="https://..." className="min-w-0 flex-1 rounded-lg border border-line bg-bg px-2.5 py-1.5 text-[12.5px] outline-none focus:border-live/60" />
                <button onClick={add} className="rounded-lg px-3 text-[12.5px] font-semibold text-white" style={{ background: pick }}>Añadir</button>
              </div>
              <div className="flex items-center gap-1.5 text-[11.5px] text-mute">Color:
                {SWATCH.map((c) => <button key={c} onClick={() => setPick(c)} aria-label={c} className="h-5 w-5 rounded-full" style={{ background: c, outline: pick === c ? `2px solid ${c}` : "none", outlineOffset: 2 }} />)}
              </div>
              <p className="text-[11px] text-mute">Para que la extensión sincronice un sitio nuevo, añádelo también en el popup de la extensión (pestaña Ajustes).</p>
            </div>
          )}
        </div>
        {err && <div className="mt-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-[12px] text-red-400">{err}</div>}

        {guide && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-4 space-y-3 rounded-xl border border-live/30 bg-live/5 p-4">
            <div className="flex items-center justify-between"><h3 className="text-[13px] font-semibold">Instalar {guide.name} como app</h3><button onClick={() => setGuide(null)} className="text-mute hover:text-ink"><X size={14} /></button></div>
            <GuideVideo id="ias-instalar-app" fallback={<InstallAnimation site={guide.url.replace(/^https:\/\//, "").replace(/\/.*$/, "")} color={colorOf(guide)} />} />
            <LinkRow label={`1. Abrir ${guide.name} en tu navegador`} url={guide.url} />
            <StepList items={[
              { where: "web", body: <>Abre el enlace en <b>Edge, Chrome o Brave</b> e inicia sesión.</> },
              { where: "web", body: <>Instálalo así: </> },
            ]} />
            <div className="space-y-1.5 pl-7 text-[12px] text-mute">
              {BROWSERS.map((b) => <div key={b.name}><b className="text-ink">{b.name}:</b> {b.steps}</div>)}
            </div>
            <p className="text-[12px] text-mute">Se crea un icono en el menú Inicio y en el escritorio. Con la extensión de Cowork Piberio activa, esa ventana sincroniza sola.</p>
          </motion.div>
        )}
        {desktop && !guide && <GuideVideo id="ias-ventana-propia" fallback={<div className="mt-4"><MockScreen scene={{ url: "", app: true, side: ["Mis IAs"], active: 0, block: "Ventana aquí", caption: "Se abre la IA en su propia ventana, con la sesión guardada." }} /></div>} />}
      </motion.div>
    </motion.div>
  );
}
