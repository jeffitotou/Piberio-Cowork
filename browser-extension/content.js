// =====================================================================
// AI Sync Workspace · content.js (arranque)
// Elige el adaptador de la web actual y arranca el motor de core/.
// Se carga DESPUÉS de core/*.js y adapters/*.js (ver manifest.json).
// =====================================================================
(async () => {
  'use strict';
  if (globalThis.__AI_SYNC_LOADED__) return;
  globalThis.__AI_SYNC_LOADED__ = true;

  const A = window.AISync;
  if (!A?.createEngine) return;

  const SETTING_KEYS = ['syncActive', 'author', 'projectId', 'projectName', 'supabaseUrl', 'supabaseKey'];
  const stored = await chrome.storage.local.get([...SETTING_KEYS, 'customSites']);

  // 1) Adaptador integrado, o 2) sitio personalizado que el usuario definió.
  let adapter = A.findAdapter(location.hostname);
  if (!adapter) {
    const site = (stored.customSites || []).find((s) => s.host === location.hostname);
    if (site?.selectorUser && site?.selectorAssistant) adapter = A.makeCustomAdapter(site);
  }
  if (!adapter) return;

  const engine = A.createEngine(adapter);
  A.settings = Object.fromEntries(SETTING_KEYS.map((k) => [k, stored[k]]));

  // Estado de esta pestaña: ok | off | config | error
  const currentState = () => {
    const s = A.settings;
    if (!s.syncActive) return 'off';
    if (!(s.author && s.projectId && s.supabaseUrl && s.supabaseKey)) return 'config';
    return A.runtime.lastError ? 'error' : 'ok';
  };
  let reported = null;
  const report = () => {
    const state = currentState();
    if (state === reported) return;
    reported = state;
    chrome.runtime.sendMessage({ type: 'tabState', state }).catch(() => {});
  };
  A.on('state', report);

  const apply = () => {
    if (A.isReady()) engine.start(); else engine.stop();
    report();
  };
  apply();

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local') return;
    for (const [k, { newValue }] of Object.entries(changes)) {
      if (SETTING_KEYS.includes(k)) A.settings[k] = newValue;
    }
    if ('projectId' in changes || 'supabaseUrl' in changes || 'supabaseKey' in changes) A.runtime.lastError = null;
    apply();
  });

  // Mensajes desde el popup
  chrome.runtime.onMessage.addListener((req, _sender, sendResponse) => {
    if (req?.type === 'ping') {
      sendResponse({
        ok: true,
        adapter: { id: adapter.id, label: adapter.label, version: adapter.version, custom: !!adapter.custom },
        state: currentState(),
        error: A.runtime.lastError,
        streaming: A.runtime.streaming,
      });
    } else if (req?.type === 'syncAll') {
      if (!A.isReady()) { sendResponse({ ok: false, error: 'Sync desactivado o sin configurar' }); return; }
      sendResponse({ ok: true, count: engine.syncAll() });
    } else if (req?.type === 'diagnose') {
      sendResponse({ ok: true, report: A.diagnose(adapter, currentState()) });
    }
  });
})();
