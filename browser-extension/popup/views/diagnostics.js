// Botón Diagnóstico: pide un informe a la pestaña elegida y deja copiarlo.
import { $, setStatus } from '../store.js';
import { getTarget } from './tabs.js';

let lastText = '';

function show(report) {
  const sum = $('diagSummary');
  sum.replaceChildren();
  const head = document.createElement('div');
  head.className = report.ok ? 'good' : 'hint';
  head.textContent = report.ok
    ? `✓ ${report.adapter.label}: ve ${report.found.user} mensajes tuyos y ${report.found.assistant} respuestas.`
    : `⚠ ${report.adapter.label}: hay algo que revisar.`;
  sum.append(head, ...report.hints.map((h) => Object.assign(document.createElement('div'), { className: 'hint', textContent: '• ' + h })));
  lastText = JSON.stringify(report, null, 2);
  $('diagReport').textContent = lastText;
  $('diagCard').hidden = false;
}

export function initDiagnostics() {
  $('diagBtn').addEventListener('click', async () => {
    const id = getTarget();
    if (!id) { setStatus('Abre una IA compatible primero.', 'err'); return; }
    try {
      const res = await chrome.tabs.sendMessage(id, { type: 'diagnose' });
      if (res?.ok) show(res.report); else setStatus('La pestaña no respondió.', 'err');
    } catch {
      setStatus('Recarga la pestaña del chat (la extensión aún no estaba cargada).', 'err');
    }
  });
  $('diagClose').addEventListener('click', () => { $('diagCard').hidden = true; });
  $('diagCopy').addEventListener('click', async () => {
    await navigator.clipboard.writeText(lastText);
    setStatus('Informe copiado ✓', 'ok');
  });
}
