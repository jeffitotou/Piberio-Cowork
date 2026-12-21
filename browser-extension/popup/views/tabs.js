// Pestañas de IA abiertas y su estado (ping a cada content script).
import { $, state, activeTab } from '../store.js';
import { aiIcon } from './aiicon.js';

const STATES = {
  ok:      { dot: 'ok',   text: 'Conectada' },
  off:     { dot: '',     text: 'Sincronización apagada' },
  config:  { dot: 'warn', text: 'Falta configurar' },
  error:   { dot: 'err',  text: 'Error de envío' },
  noscript:{ dot: 'warn', text: 'Recarga la pestaña (F5)' },
};

let target = null;          // pestaña elegida para "Enviar este chat" y Diagnóstico
export const getTarget = () => target;

const ping = (tabId) =>
  Promise.race([
    chrome.tabs.sendMessage(tabId, { type: 'ping' }),
    new Promise((r) => setTimeout(() => r(null), 800)),
  ]).catch(() => null);

function aiHosts() {
  const builtin = chrome.runtime.getManifest().host_permissions
    .filter((h) => !h.includes('supabase.co'))
    .map((h) => h.replace(/^https:\/\//, '').replace(/\/\*$/, ''));
  const custom = (state.customSites || []).map((s) => s.host);
  return [...builtin, ...custom];
}

export async function renderTabs() {
  const list = $('tabs');
  const urls = aiHosts().map((h) => `https://${h}/*`);
  const tabs = (await chrome.tabs.query({ url: urls })).sort((a, b) => b.lastAccessed - a.lastAccessed);
  const current = await activeTab();

  if (!tabs.length) {
    list.replaceChildren(Object.assign(document.createElement('li'), {
      className: 'muted', textContent: 'No hay ninguna IA abierta todavía. Ábrela con estos botones 👇',
    }));
    target = null;
    return;
  }

  const rows = await Promise.all(tabs.map(async (tab) => ({ tab, info: await ping(tab.id) })));
  if (!target || !tabs.some((t) => t.id === target)) {
    target = (tabs.find((t) => t.id === current?.id) || tabs[0]).id;
  }

  list.replaceChildren(...rows.map(({ tab, info }) => {
    const st = STATES[info ? info.state : 'noscript'];
    const host = new URL(tab.url).hostname;
    const li = document.createElement('li');
    li.className = `tab${tab.id === target ? ' active' : ''}`;
    const btn = document.createElement('button');
    btn.className = 'tab-btn';
    btn.title = tab.title || '';
    const dot = document.createElement('span');
    dot.className = `dot ${st.dot}${info?.streaming ? ' pulse' : ''}`;
    const name = document.createElement('span');
    name.className = 'name';
    name.textContent = info?.adapter.label || host;
    const text = document.createElement('span');
    text.className = 'info';
    text.textContent = info?.streaming ? 'IA escribiendo…' : st.text;
    btn.append(aiIcon(host), name, text, dot);
    btn.addEventListener('click', () => { target = tab.id; renderTabs(); });
    li.append(btn);
    return li;
  }));
}
