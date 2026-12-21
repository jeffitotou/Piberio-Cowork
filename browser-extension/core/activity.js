// AI Sync · core/activity.js
// Actividad en vivo ("Trabajando...") vía Realtime Broadcast por REST.
// Contrato con la app de escritorio: topic `activity:<project_id>`, evento `status`.
(() => {
  'use strict';
  const A = window.AISync;
  let lastBroadcast = 0;

  A.broadcastActivity = async (adapter, state) => {
    if (!A.isReady()) return;
    const now = Date.now();
    if (state === 'working' && now - lastBroadcast < 4000) return;
    lastBroadcast = now;
    try {
      await fetch(`${A.restBase()}/realtime/v1/api/broadcast`, {
        method: 'POST',
        headers: A.authHeaders(),
        body: JSON.stringify({
          messages: [{
            topic: `activity:${A.settings.projectId}`,
            event: 'status',
            payload: { author: A.settings.author, ai_source: adapter.id, state, at: new Date().toISOString() },
          }],
        }),
      });
    } catch { /* la actividad es opcional: si falla, no pasa nada */ }
  };
})();
