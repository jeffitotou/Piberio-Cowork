// Estado compartido del popup (todo vive en chrome.storage.local;
// los content scripts lo escuchan en vivo).
export const $ = (id) => document.getElementById(id);

export const state = {};
const subs = [];
export const onState = (fn) => subs.push(fn);

export async function load() {
  Object.assign(state, await chrome.storage.local.get(null));
}
export async function set(patch) {
  Object.assign(state, patch);
  await chrome.storage.local.set(patch);
}
chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== 'local') return;
  for (const [k, { newValue }] of Object.entries(changes)) state[k] = newValue;
  subs.forEach((fn) => fn(changes));
});

let statusTimer;
export function setStatus(text, kind = '') {
  const el = $('status');
  el.textContent = text;
  el.className = `status ${kind}`;
  clearTimeout(statusTimer);
  if (text && kind !== 'err') statusTimer = setTimeout(() => { el.textContent = ''; }, 6000);
}

export function timeAgo(iso) {
  const s = Math.round((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return 'hace unos segundos';
  if (s < 3600) return `hace ${Math.round(s / 60)} min`;
  if (s < 86400) return `hace ${Math.round(s / 3600)} h`;
  return new Date(iso).toLocaleString('es');
}

export async function activeTab() {
  const [tab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
  return tab;
}
