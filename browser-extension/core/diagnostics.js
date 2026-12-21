// AI Sync · core/diagnostics.js
// Informe para el botón "Diagnóstico". No incluye el contenido de los mensajes
// (solo cantidades y longitudes), así que se puede pegar en una issue.
(() => {
  'use strict';
  const A = window.AISync;

  const count = (sel) => {
    if (!sel) return { n: null, error: 'sin selector' };
    try { return { n: document.querySelectorAll(sel).length }; }
    catch (e) { return { n: 0, error: e.message }; }
  };

  A.diagnose = (adapter, state) => {
    const s = A.settings;
    const user = count(adapter.expect?.user);
    const assistant = count(adapter.expect?.assistant);
    const all = count(adapter.selector);

    const samples = [];
    try {
      for (const el of [...document.querySelectorAll(adapter.selector)].slice(-4)) {
        const m = A.readMessage(adapter, el);
        samples.push(m ? { role: m.role, chars: m.text.length, complete: !!m.complete } : { role: null });
      }
    } catch { /* ya queda reflejado en all.error */ }

    const hints = [];
    if (all.error || user.error || assistant.error) hints.push('Un selector es inválido: revisa el adaptador.');
    if (!user.n && !assistant.n) hints.push('Los selectores no encuentran ningún mensaje. Si ya hay un chat abierto, la web probablemente cambió su HTML: hay que actualizar el adaptador.');
    else if (user.n && !assistant.n) hints.push('Se ven tus mensajes pero ninguna respuesta de la IA: el selector de respuesta puede haber cambiado (o la IA aún no respondió).');
    else if (!user.n && assistant.n) hints.push('Se ven respuestas pero no tus mensajes: el selector de usuario puede haber cambiado.');
    if (samples.some((x) => x.role === null)) hints.push('Algún elemento no se pudo leer (read() devolvió null).');
    if (samples.some((x) => x.chars === 0)) hints.push('Algún mensaje se lee vacío: la limpieza o el selector interno falla.');
    if (A.runtime.lastError) hints.push('Último error: ' + A.runtime.lastError);

    return {
      extension: chrome.runtime.getManifest().version,
      adapter: { id: adapter.id, label: adapter.label, version: adapter.version },
      page: { host: location.hostname, path: location.pathname },
      state,
      config: {
        syncActive: !!s.syncActive, supabase: !!(s.supabaseUrl && s.supabaseKey),
        author: !!s.author, project: !!s.projectId,
      },
      selectors: { user: adapter.expect?.user || null, assistant: adapter.expect?.assistant || null },
      found: { user: user.n, assistant: assistant.n, turns: all.n },
      samples,
      runtime: { scans: A.runtime.scans, lastScanAt: A.runtime.lastScanAt, readErrors: A.runtime.readErrors, streaming: A.runtime.streaming },
      ok: !hints.length,
      hints,
    };
  };
})();
