// Adaptador de claude.ai
(() => {
  'use strict';
  const A = window.AISync;
  A.registerAdapter({
    id: 'claude',
    label: 'Claude',
    version: 1,
    hosts: ['claude.ai'],
    stableScans: 1, // Claude avisa al terminar; basta 1 escaneo igual
    cleaners: ['a11y', 'icons', 'dedupeLead'],
    selector: '[data-testid="user-message"], [data-is-streaming]',
    // "/new" es un chat vacío; al enviar el primer mensaje pasa a /chat/<uuid>.
    isNewChatPath: (path) => path === '/new' || path === '/',
    read(el) {
      if (el.matches('[data-testid="user-message"]')) {
        return { role: 'user', text: A.textOf(el), md: A.mdOf(el), complete: true };
      }
      if (el.parentElement?.closest('[data-is-streaming]')) return null; // anidado
      const body = el.querySelector('.font-claude-response, .font-claude-message') || el;
      // Claude marca de forma explícita cuándo terminó de escribir.
      return { role: 'assistant', text: A.textOf(body), md: A.mdOf(body), complete: el.getAttribute('data-is-streaming') === 'false' };
    },
    expect: { user: '[data-testid="user-message"]', assistant: '[data-is-streaming]' },
  });
})();
