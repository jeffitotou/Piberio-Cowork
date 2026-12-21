// Último mensaje sincronizado + botón "Enviar este chat".
import { $, state, timeAgo, setStatus } from '../store.js';
import { getTarget } from './tabs.js';

export function renderLastSync() {
  const box = $('lastSync');
  const l = state.lastSync;
  box.replaceChildren();
  if (!l) { box.textContent = 'Todavía nada.'; box.classList.add('muted'); return; }
  box.classList.remove('muted');

  const meta = document.createElement('div');
  meta.className = 'meta';
  const dot = document.createElement('span');
  dot.className = `dot ${l.status === 'ok' ? 'ok' : 'err'}`;
  const info = document.createElement('span');
  info.className = 'muted';
  info.textContent = `${l.ai_source} · ${l.role === 'user' ? 'tú' : 'IA'} · #${l.projectName} · ${timeAgo(l.at)}`;
  meta.append(dot, info);

  const body = document.createElement('div');
  body.textContent = l.status === 'ok' ? l.preview : `Error: ${l.error}`;
  box.append(meta, body);
}

export function initLastSync() {
  $('syncAll').addEventListener('click', async () => {
    const id = getTarget();
    if (!id) { setStatus('Abre un chat de IA primero.', 'err'); return; }
    try {
      const res = await chrome.tabs.sendMessage(id, { type: 'syncAll' });
      if (res?.ok) setStatus(`Enviando ${res.count} mensajes (los repetidos se ignoran)`, 'ok');
      else setStatus(res?.error || 'No se pudo enviar', 'err');
    } catch {
      setStatus('Recarga la pestaña del chat (la extensión aún no estaba cargada).', 'err');
    }
  });
}
