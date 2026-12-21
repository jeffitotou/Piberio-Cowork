// Iconos de las IAs (círculo de color con inicial, mismos colores del logo).
import { AI_META } from '../guides.js';

export function aiIcon(host) {
  const meta = Object.entries(AI_META).find(([h]) => host && host.includes(h))?.[1];
  const el = document.createElement('span');
  el.className = 'ai-ico';
  el.style.background = meta?.color || '#6b7280';
  el.textContent = meta?.letter || (host || '?')[0].toUpperCase();
  return el;
}
export const aiName = (host) => Object.entries(AI_META).find(([h]) => host && host.includes(h))?.[1].name || host;
