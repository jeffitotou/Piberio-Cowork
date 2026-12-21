import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { Gauge, LayoutPanelLeft, Monitor, Moon, Palette, Sun, Type, UserRound, Volume2, VolumeX, X, Zap } from "lucide-react";
import { resetLayout, updateSettings, useSettings, type TextSize, type ThemePref } from "../services/settings";
import { setMuted, setVolume, sounds } from "../utils/soundEffects";
import { clearConfig } from "../services/config";
import { clearMySlug } from "../services/identity";
import type { Member } from "../types";
import { DownloadCloud, Loader2, RefreshCw } from "lucide-react";
import { checkForUpdates, openUpdateDialog, useUpdater } from "../services/updater";
import { MemberAvatar } from "./MemberAvatar";

interface Props { me: Member; onEditProfile: () => void; onClose: () => void }

function Section({ icon, color, title, children }: { icon: ReactNode; color: string; title: string; children: ReactNode }) {
  return (
    <section className="rounded-xl border border-line bg-bg/40 p-4">
      <h3 className="mb-3 flex items-center gap-2 text-[12px] font-semibold uppercase tracking-wide text-mute">
        <span className="grid h-6 w-6 place-items-center rounded-md" style={{ background: `${color}22`, color }}>{icon}</span>
        {title}
      </h3>
      <div className="space-y-3">{children}</div>
    </section>
  );
}

function Row({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="min-w-0">
        <div className="text-[13px]">{label}</div>
        {hint && <div className="text-[11px] text-mute">{hint}</div>}
      </div>
      {children}
    </div>
  );
}

function Switch({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)}
      className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${on ? "bg-live" : "bg-line"}`}>
      <motion.span className="absolute top-0.5 h-4 w-4 rounded-full bg-white shadow" animate={{ left: on ? 18 : 2 }} transition={{ type: "spring", stiffness: 500, damping: 32 }} />
    </button>
  );
}

function Segmented<T extends string>({ value, options, onChange }: { value: T; options: { id: T; label: ReactNode; title?: string }[]; onChange: (v: T) => void }) {
  return (
    <div className="flex gap-0.5 rounded-lg bg-panel2 p-0.5">
      {options.map((o) => (
        <button key={o.id} title={o.title} onClick={() => onChange(o.id)}
          className={`relative flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[12px] ${value === o.id ? "text-ink" : "text-mute hover:text-ink"}`}>
          {value === o.id && <motion.span layoutId={`seg-${options.map((x) => x.id).join("")}`} className="absolute inset-0 rounded-md bg-panel" transition={{ type: "spring", stiffness: 500, damping: 36 }} />}
          <span className="relative flex items-center gap-1.5">{o.label}</span>
        </button>
      ))}
    </div>
  );
}

export function SettingsDialog({ me, onEditProfile, onClose }: Props) {
  const upd = useUpdater();
  const s = useSettings();

  const reconfigure = () => {
    if (!confirm("Esto borra la conexiÃ³n guardada en este PC (no toca tus datos en Supabase). Â¿Continuar?")) return;
    clearConfig(); clearMySlug(); location.reload();
  };

  return (
    <motion.div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.div
        className="flex max-h-full w-[520px] flex-col rounded-2xl border border-line bg-panel"
        initial={{ opacity: 0, y: 14, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8, scale: 0.98 }}
        transition={{ type: "spring", stiffness: 420, damping: 32 }}
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex items-center justify-between border-b border-line px-5 py-3.5">
          <h2 className="text-base font-semibold">ConfiguraciÃ³n</h2>
          <button onClick={onClose} className="hv rounded-md p-1 text-mute hover:text-ink" title="Cerrar"><X size={16} /></button>
        </header>

        <div className="space-y-3 overflow-y-auto p-5">
          <Section icon={<Palette size={14} />} color="#9d4edd" title="Apariencia">
            <Row label="Tema">
              <Segmented<ThemePref> value={s.theme} onChange={(theme) => updateSettings({ theme })} options={[
                { id: "system", label: <><Monitor size={13} /> Sistema</> },
                { id: "light", label: <><Sun size={13} /> Claro</> },
                { id: "dark", label: <><Moon size={13} /> Oscuro</> },
              ]} />
            </Row>
            <Row label="TamaÃ±o del texto" hint="De los mensajes">
              <Segmented<TextSize> value={s.textSize} onChange={(textSize) => updateSettings({ textSize })} options={[
                { id: "s", label: <span className="text-[11px]">A</span>, title: "PequeÃ±o" },
                { id: "m", label: <span className="text-[13px]">A</span>, title: "Normal" },
                { id: "l", label: <span className="text-[15px]">A</span>, title: "Grande" },
                { id: "xl", label: <span className="text-[17px]">A</span>, title: "Muy grande" },
              ]} />
            </Row>
            <Row label="Animaciones reducidas" hint="Menos movimiento en toda la app">
              <Switch on={s.reduceMotion} onChange={(reduceMotion) => updateSettings({ reduceMotion })} label="Animaciones reducidas" />
            </Row>
          </Section>

          <Section icon={<Gauge size={14} />} color="#22e58b" title="Sonido">
            <Row label="Sonidos" hint="Avisos de mensajes y conexiÃ³n">
              <Switch on={!s.muted} onChange={(on) => setMuted(!on)} label="Sonidos" />
            </Row>
            <Row label="Volumen">
              <div className="flex items-center gap-2">
                {s.muted || s.volume === 0 ? <VolumeX size={15} className="text-red-400" /> : <Volume2 size={15} className="text-live" />}
                <input type="range" min={0} max={100} value={Math.round(s.volume * 100)} disabled={s.muted}
                  onChange={(e) => setVolume(Number(e.target.value) / 100)}
                  onPointerUp={() => sounds.other()}
                  className="w-36 accent-[#22e58b] disabled:opacity-40" aria-label="Volumen" />
                <span className="w-8 text-right text-[11px] tabular-nums text-mute">{Math.round(s.volume * 100)}%</span>
              </div>
            </Row>
          </Section>

          <Section icon={<LayoutPanelLeft size={14} />} color="#4e8cff" title="Ventanas de chat">
            <Row label="TamaÃ±o de columnas" hint="Los presets estÃ¡n arriba, junto al selector de colaboradores">
              <button onClick={resetLayout} className="hv rounded-lg border border-line px-3 py-1.5 text-[12px] text-mute hover:text-ink">Restablecer 50 / 50</button>
            </Row>
          </Section>

          <Section icon={<UserRound size={14} />} color="#ff7b54" title="Perfil">
            <Row label={me.display_name} hint="Tu nombre y color en el equipo">
              <div className="flex items-center gap-3">
                <MemberAvatar member={me} size={30} />
                <button onClick={() => { onClose(); onEditProfile(); }} className="hv rounded-lg border border-line px-3 py-1.5 text-[12px] text-mute hover:text-ink">Editar perfil</button>
              </div>
            </Row>
            <Row label="ConexiÃ³n" hint="Cambiar de proyecto Supabase">
              <button onClick={reconfigure} className="hv flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-[12px] text-mute hover:text-ink"><Zap size={13} /> Reconfigurar</button>
            </Row>
          </Section>

          <Section icon={<DownloadCloud size={14} />} color="#22e58b" title="Actualizaciones">
            <Row label="Versión de la app" hint={upd.status === "none" ? "Estás al día" : upd.status === "available" ? `Disponible la ${upd.version}` : upd.status === "error" ? "No se pudo comprobar" : "Se comprueba sola al abrir"}>
              {upd.status === "available" ? (
                <button onClick={() => { onClose(); openUpdateDialog(); }} className="rounded-lg bg-live px-3 py-1.5 text-[12px] font-semibold text-black hover:opacity-90">Actualización disponible</button>
              ) : (
                <button onClick={() => void checkForUpdates(false)} disabled={upd.status === "checking"} className="hv flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-[12px] text-mute hover:text-ink disabled:opacity-60">
                  {upd.status === "checking" ? <Loader2 size={13} className="animate-spin" /> : <RefreshCw size={13} />} Buscar actualizaciones
                </button>
              )}
            </Row>
          </Section>

          <div className="flex items-center justify-center gap-1.5 pt-1 text-[11px] text-mute"><Type size={11} /> AI Sync Workspace v1.0.1</div>
        </div>
      </motion.div>
    </motion.div>
  );
}
