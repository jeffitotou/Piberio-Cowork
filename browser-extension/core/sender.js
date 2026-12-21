// AI Sync · core/sender.js
// Cola de envío a Supabase (REST), huella SHA-256 y registro de "último sync".
(() => {
  'use strict';
  const A = window.AISync;

  async function sha256(text) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
  }

  A.restBase = () => (A.settings.supabaseUrl || '').replace(/\/+$/, '');
  A.authHeaders = () => ({
    apikey: A.settings.supabaseKey,
    Authorization: `Bearer ${A.settings.supabaseKey}`,
    'Content-Type': 'application/json',
  });
  A.isReady = () => {
    const s = A.settings;
    return !!(s.syncActive && s.author && s.projectId && s.supabaseUrl && s.supabaseKey);
  };

  async function insertMessage(adapter, { role, text, md }) {
    if (!A.isReady()) return;
    const s = A.settings;
    const conversation = A.conversationKey(adapter);
    const row = {
      project_id: s.projectId,
      author: s.author,
      ai_source: adapter.id,
      role,
      content: md || text,
      source_url: conversation,
      // El mismo mensaje del mismo chat nunca se duplica en un proyecto,
      // aunque se recargue la página o se pulse "Enviar chat completo".
      // La huella usa el texto plano (no el Markdown) para no duplicar mensajes ya guardados.
      fingerprint: await sha256([s.projectId, adapter.id, conversation, role, text].join('|')),
    };

    let status = 'ok';
    let error = null;
    try {
      const res = await fetch(`${A.restBase()}/rest/v1/messages?on_conflict=fingerprint`, {
        method: 'POST',
        headers: { ...A.authHeaders(), Prefer: 'resolution=ignore-duplicates,return=minimal' },
        body: JSON.stringify(row),
      });
      if (!res.ok) { status = 'error'; error = `${res.status} ${(await res.text()).slice(0, 200)}`; }
    } catch (e) {
      status = 'error';
      error = String(e?.message || e);
    }

    A.runtime.lastError = status === 'error' ? error : null;
    A.emit('state');
    await chrome.storage.local.set({
      lastSync: {
        at: new Date().toISOString(),
        status,
        error,
        ai_source: adapter.id,
        role,
        preview: (md || text).slice(0, 120),
        projectName: s.projectName || '',
      },
    });
  }

  // Cola secuencial: los mensajes llegan a Supabase en el mismo orden del chat.
  let queue = Promise.resolve();
  A.send = (adapter, msg) => (queue = queue.then(() => insertMessage(adapter, msg)).catch(() => {}));
})();
