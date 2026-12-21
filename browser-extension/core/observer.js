// AI Sync · core/observer.js
// Motor: MutationObserver con debounce, historial ignorado (baseline) y
// respuestas de la IA solo cuando están completas Y estables.
(() => {
  'use strict';
  const A = window.AISync;

  const DEBOUNCE_MS = 700;      // espera tras la última mutación
  const MAX_WAIT_MS = 3000;     // durante el streaming, escanear al menos cada 3 s
  const STABLE_RECHECK_MS = 1500;
  const BASELINE_MS = 3000;     // al abrir un chat existente, su historial no se envía

  A.createEngine = (adapter) => {
    const seen = new WeakSet();        // elementos ya enviados (o historial ignorado)
    const lastText = new WeakMap();    // texto del escaneo anterior (para estabilidad)
    const stableCount = new WeakMap(); // escaneos seguidos con el mismo texto
    const isNewChatPath = adapter.isNewChatPath || (() => false);
    let observer = null;
    let debounceTimer = null;
    let maxWaitTimer = null;
    let recheckTimer = null;
    let baselineUntil = 0;
    let currentPath = location.pathname;
    let streaming = false;

    // Al abrir (o navegar a) un chat ya existente, lo que se pinte en los
    // primeros segundos es "historial" y no se vuelca al proyecto. Excepción:
    // venir de un chat vacío significa que el usuario acaba de escribir su
    // primer mensaje, y ese sí se envía.
    function beginBaseline(prevPath) {
      const fromEmptyChat = prevPath !== null && isNewChatPath(prevPath);
      baselineUntil = fromEmptyChat || isNewChatPath(location.pathname) ? 0 : Date.now() + BASELINE_MS;
    }

    function onMutations() {
      if (location.pathname !== currentPath) {
        const prev = currentPath;
        currentPath = location.pathname;
        beginBaseline(prev);
      }
      scheduleScan();
    }

    function scheduleScan() {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(runScan, DEBOUNCE_MS);
      if (!maxWaitTimer) maxWaitTimer = setTimeout(runScan, MAX_WAIT_MS);
    }

    function runScan() {
      clearTimeout(debounceTimer);
      clearTimeout(maxWaitTimer);
      debounceTimer = maxWaitTimer = null;
      if (!observer) return;
      A.runtime.scans++;
      A.runtime.lastScanAt = new Date().toISOString();

      const inBaseline = Date.now() < baselineUntil;
      let pending = false;
      let nowStreaming = false;
      let nodes = [];
      try { nodes = document.querySelectorAll(adapter.selector); }
      catch (e) { A.runtime.lastError = 'selector inválido: ' + e.message; A.emit('state'); return; }

      for (const el of nodes) {
        if (seen.has(el)) continue;
        const msg = A.readMessage(adapter, el);
        if (!msg) continue;

        if (inBaseline) {
          // Historial: se ignora, salvo una respuesta que aún se está escribiendo.
          if (msg.role === 'user' || msg.complete) seen.add(el);
          continue;
        }
        if (!msg.text) { pending = true; continue; }

        if (msg.role === 'user') {
          seen.add(el);
          A.send(adapter, msg);
          continue;
        }

        // Respuesta de la IA: solo cuando está completa Y estable.
        const same = lastText.get(el) === msg.text;
        lastText.set(el, msg.text);
        const stable = same ? (stableCount.get(el) || 0) + 1 : 0;
        stableCount.set(el, stable);
        if (msg.complete && stable >= adapter.stableScans) {
          seen.add(el);
          A.send(adapter, msg);
        } else {
          pending = true;
          nowStreaming = true;
        }
      }

      if (nowStreaming !== streaming) {
        streaming = nowStreaming;
        A.runtime.streaming = streaming;
        A.broadcastActivity(adapter, streaming ? 'working' : 'idle');
      } else if (streaming) {
        A.broadcastActivity(adapter, 'working');
      }

      // Si quedó algo a medias, volvemos a mirar aunque no haya más mutaciones.
      clearTimeout(recheckTimer);
      if (pending || inBaseline) recheckTimer = setTimeout(runScan, STABLE_RECHECK_MS);
    }

    function start() {
      if (observer) return;
      beginBaseline(null);
      observer = new MutationObserver(onMutations);
      observer.observe(document.body, {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,
        attributeFilter: ['data-is-streaming', 'aria-busy', ...(adapter.attributes || [])],
      });
      scheduleScan();
    }

    function stop() {
      observer?.disconnect();
      observer = null;
      clearTimeout(debounceTimer);
      clearTimeout(maxWaitTimer);
      clearTimeout(recheckTimer);
      debounceTimer = maxWaitTimer = recheckTimer = null;
    }

    // Envía TODO el chat visible (incluido el historial) al proyecto activo.
    function syncAll() {
      let count = 0;
      for (const el of document.querySelectorAll(adapter.selector)) {
        const msg = A.readMessage(adapter, el);
        if (!msg?.text || (msg.role === 'assistant' && !msg.complete)) continue;
        seen.add(el);
        A.send(adapter, msg);
        count++;
      }
      return count;
    }

    return { start, stop, syncAll, isRunning: () => !!observer };
  };
})();
