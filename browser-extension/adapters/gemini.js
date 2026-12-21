// Adaptador de gemini.google.com
(() => {
  'use strict';
  const A = window.AISync;
  A.registerAdapter({
    id: 'gemini',
    label: 'Gemini',
    version: 1,
    hosts: ['gemini.google.com'],
    stableScans: 2, // sin flag fiable: ~3 s sin cambios = respuesta terminada
    cleaners: ['a11y', 'icons', 'dedupeLead'],
    attributes: ['data-turn-status'],
    // UI nueva: cada turno es <section data-test-id="user-query|model-response">.
    // Las clases son generadas, por eso se usan los data-test-id.
    selector: '[data-test-id="user-query"], [data-test-id="model-response"], user-query, model-response',
    isNewChatPath: (path) => /^\/(u\/\d+\/)?app\/?$/.test(path) || path === '/',
    read(el) {
      const isUser = el.getAttribute('data-test-id') === 'user-query' || el.tagName.toLowerCase() === 'user-query';
      if (isUser) {
        const q = el.querySelector('.query-text') || el;
        return { role: 'user', text: A.textOf(q), md: A.mdOf(q), complete: true };
      }
      const body = el.querySelector('message-content .markdown') || el.querySelector('message-content') || el;
      // data-turn-status="settled" = respuesta terminada; además se exige
      // texto estable entre escaneos (stableScans).
      const status = el.getAttribute('data-turn-status');
      const busy = (status !== null && status !== 'settled') || !!el.querySelector('[aria-busy="true"]');
      return { role: 'assistant', text: A.textOf(body), md: A.mdOf(body), complete: !busy };
    },
    expect: { user: '[data-test-id="user-query"], user-query', assistant: '[data-test-id="model-response"], model-response' },
  });
})();
