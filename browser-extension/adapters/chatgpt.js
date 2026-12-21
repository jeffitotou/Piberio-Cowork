// Adaptador de chatgpt.com  (v2: UI nueva con data-transcript-key; verificado solo el lado assistant)
(() => {
  'use strict';
  const A = window.AISync;
  const USER_SEL = '[data-transcript-key="user-item"], [data-message-author-role="user"]';
  const ASSIST_SEL = '[data-transcript-key="assistant-item"], [data-message-author-role="assistant"]';
  A.registerAdapter({
    id: 'chatgpt',
    label: 'ChatGPT',
    version: 2,
    hosts: ['chatgpt.com'],
    stableScans: 2,
    cleaners: ['a11y', 'icons', 'dedupeLead'],
    selector: USER_SEL + ', ' + ASSIST_SEL,
    // "/" es el chat vacío; al enviar pasa a /c/<id>.
    isNewChatPath: (path) => path === '/' || /^\/g\/[^/]+\/?$/.test(path),
    read(el) {
      const isUser = el.matches(USER_SEL);
      if (isUser) {
        const body = el.querySelector('.whitespace-pre-wrap, [data-markdown-text-style], [data-d-component="text"]') || el;
        return { role: 'user', text: A.textOf(body), md: A.mdOf(body), complete: true };
      }
      const body = el.querySelector('[data-markdown-text-style="assistant-message"], .markdown') || el;
      // La respuesta final lleva data-final-response cuando termina; además botón Detener.
      const unit = el.closest('[data-chatgpt-assistant-response]') || el.querySelector('[data-chatgpt-assistant-response]');
      const notFinal = unit ? !unit.hasAttribute('data-final-response') : false;
      const busy = notFinal || !!document.querySelector('[data-testid="stop-button"], button[aria-label="Stop streaming"], button[aria-label="Detener streaming"], button[aria-label="Detener"]');
      return { role: 'assistant', text: A.textOf(body), md: A.mdOf(body), complete: !busy };
    },
    expect: { user: USER_SEL, assistant: ASSIST_SEL },
  });
})();
