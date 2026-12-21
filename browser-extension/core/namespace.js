// AI Sync · core/namespace.js
// Crea el espacio compartido window.AISync. Los content scripts de MV3 no
// admiten `import`, así que todos los archivos de core/ y adapters/ se cargan
// como scripts clásicos (en el orden del manifest) y se hablan por aquí.
(() => {
  'use strict';
  if (window.AISync) return;

  const listeners = {};
  window.AISync = {
    VERSION: '1.0.0',
    adapters: {},   // id -> adaptador (ver adapters/README.md)
    cleaners: {},   // nombre -> (texto) => texto
    settings: {},   // espejo de chrome.storage.local (lo rellena content.js)
    runtime: { lastError: null, streaming: false, scans: 0, lastScanAt: null, readErrors: 0 },
    on(evt, fn) { (listeners[evt] ||= []).push(fn); },
    emit(evt, data) { (listeners[evt] || []).forEach((fn) => { try { fn(data); } catch { /* un oyente roto no debe parar el motor */ } }); },
  };
})();
