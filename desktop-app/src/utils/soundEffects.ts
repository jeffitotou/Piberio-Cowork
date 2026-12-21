// Sonidos sintetizados con Web Audio API (sin archivos externos).
// Cadena: oscilador -> envolvente -> filtro paso bajo -> eco muy leve -> salida.
import { getSettings, updateSettings } from "../services/settings";

let ctx: AudioContext | null = null;
let bus: GainNode | null = null;
let lastPlay = 0;

export const isMuted = () => getSettings().muted;
export function setMuted(v: boolean) {
  updateSettings({ muted: v });
  if (!v) setTimeout(() => sounds.unmute(), 30); // confirmación al activar
}
export function setVolume(v: number) {
  updateSettings({ volume: Math.min(1, Math.max(0, v)) });
}

function ensure(): AudioContext {
  if (ctx && bus) return ctx;
  ctx = new AudioContext();
  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 3800;
  const delay = ctx.createDelay();
  delay.delayTime.value = 0.13;
  const fb = ctx.createGain();
  fb.gain.value = 0.22;
  const wet = ctx.createGain();
  wet.gain.value = 0.28;
  bus = ctx.createGain();
  bus.gain.value = 0.9;
  bus.connect(lp);
  lp.connect(ctx.destination);
  lp.connect(delay);
  delay.connect(fb).connect(delay);
  delay.connect(wet).connect(ctx.destination);
  return ctx;
}

function tone(freq: number, at: number, dur: number, type: OscillatorType, vol: number, slideTo?: number) {
  if (!ctx || !bus) return;
  const t = ctx.currentTime + at;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(bus);
  osc.start(t);
  osc.stop(t + dur + 0.03);
}

function play(fn: () => void, force = false) {
  const st = getSettings();
  if ((st.muted || st.volume <= 0) && !force) return;
  const now = Date.now();
  if (!force && now - lastPlay < 180) return; // evita ráfagas (p. ej. al sincronizar historial)
  lastPlay = now;
  try {
    const c = ensure();
    if (c.state === "suspended") void c.resume();
    if (bus) bus.gain.value = 0.9 * st.volume;
    fn();
  } catch { /* sin audio disponible */ }
}

export const sounds = {
  /** Mensaje propio: burbuja suave ascendente */
  own: () => play(() => { tone(520, 0, 0.14, "sine", 0.1, 800); }),
  /** Respuesta de Claude: dos notas cálidas, intervalo de quinta */
  claude: () => play(() => { tone(523, 0, 0.16, "triangle", 0.1); tone(784, 0.1, 0.26, "sine", 0.09); }),
  /** Respuesta de Gemini: arpegio brillante ascendente */
  gemini: () => play(() => { tone(659, 0, 0.12, "sine", 0.08); tone(880, 0.08, 0.12, "sine", 0.08); tone(1318, 0.16, 0.26, "sine", 0.07); }),
  /** Otro colaborador / otra IA: campanilla genérica */
  other: () => play(() => { tone(660, 0, 0.14, "triangle", 0.1); tone(990, 0.1, 0.22, "triangle", 0.08); }),
  /** Fijar en contexto: click brillante */
  pin: () => play(() => { tone(1200, 0, 0.07, "triangle", 0.07); tone(1800, 0.05, 0.16, "sine", 0.08); }),
  /** Desfijar: click suave descendente */
  unpin: () => play(() => { tone(900, 0, 0.09, "triangle", 0.07, 600); }),
  /** Reconexión: dos notas ascendentes */
  online: () => play(() => { tone(440, 0, 0.1, "sine", 0.08); tone(660, 0.09, 0.18, "sine", 0.08); }),
  /** Desconexión / error: tono grave descendente */
  error: () => play(() => { tone(300, 0, 0.3, "sawtooth", 0.05, 140); }),
  /** Se activó el sonido */
  unmute: () => play(() => { tone(700, 0, 0.1, "sine", 0.07, 1000); }),
  /** Mensaje por IA de origen */
  forSource: (src: string) => (src === "claude" ? sounds.claude() : src === "gemini" ? sounds.gemini() : sounds.other()),
};
