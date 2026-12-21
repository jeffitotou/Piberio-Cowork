// Etiqueta y estilo por IA. Las IAs nuevas usan valores por defecto.
const KNOWN: Record<string, { label: string; from: string; to: string }> = {
  claude: { label: "Claude", from: "#ff7b54", to: "#ffb26b" },
  gemini: { label: "Gemini", from: "#4e8cff", to: "#9d4edd" },
  chatgpt: { label: "ChatGPT", from: "#10a37f", to: "#5fd3b3" },
  deepseek: { label: "DeepSeek", from: "#4d6bfe", to: "#7aa2ff" },
  antigravity: { label: "Antigravity", from: "#ff5ca8", to: "#9d4edd" },
};

export function aiLabel(src: string): string {
  return KNOWN[src]?.label ?? (src ? src[0].toUpperCase() + src.slice(1) : "IA");
}
export function aiGradient(src: string): string {
  const k = KNOWN[src] ?? { from: "#7c8cff", to: "#b6c0ff" };
  return `linear-gradient(135deg,${k.from},${k.to})`;
}
export function aiGlow(src: string): string {
  return `0 0 18px -6px ${(KNOWN[src]?.from ?? "#7c8cff")}99`;
}
/** Color principal de la IA (para iconos y detalles). */
export function aiColor(src: string): string {
  return KNOWN[src]?.from ?? "#7c8cff";
}

const PALETTE = ["#ff7b54", "#4e8cff", "#22e58b", "#9d4edd", "#ffb26b", "#ff5ca8", "#2ec4d6", "#c0d84a"];
/** Color estable por nombre de proyecto (para el icono #). */
export function projectColor(name: string): string {
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return PALETTE[h % PALETTE.length];
}
