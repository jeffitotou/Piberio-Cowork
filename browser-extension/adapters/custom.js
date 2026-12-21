// Adaptador para sitios personalizados (p. ej. Antigravity).
// No se registra solo: content.js llama a AISync.makeCustomAdapter(site) con la
// configuración que el usuario guardó en el popup (chrome.storage -> customSites):
//   { host, label?, id?, selectorUser, selectorAssistant, doneAttr? }
// doneAttr (opcional): "data-estado=listo" o solo "data-listo" -> la respuesta
// está terminada cuando ese atributo existe (o tiene ese valor).
(() => {
  'use strict';
  const A = window.AISync;

  const slug = (s) => String(s).toLowerCase().replace(/^www\./, '').split('.')[0].replace(/[^a-z0-9_-]/g, '').slice(0, 24) || 'custom';

  A.makeCustomAdapter = (site) => {
    const { selectorUser, selectorAssistant } = site;
    const [attrName, attrValue] = String(site.doneAttr || '').split('=');
    const id = site.id || slug(site.host);
    return {
      id,
      label: site.label || id,
      version: 1,
      custom: true,
      hosts: [site.host],
      stableScans: site.doneAttr ? 1 : 3,
      cleaners: ['a11y', 'icons'],
      selector: `${selectorUser}, ${selectorAssistant}`,
      isNewChatPath: () => false,
      read(el) {
        if (el.matches(selectorUser)) return { role: 'user', text: A.textOf(el), complete: true };
        if (!el.matches(selectorAssistant)) return null;
        let complete = true;
        if (attrName) {
          const v = el.getAttribute(attrName.trim());
          complete = attrValue === undefined ? v !== null : v === attrValue.trim();
        }
        return { role: 'assistant', text: A.textOf(el), complete };
      },
      attributes: attrName ? [attrName.trim()] : [],
      expect: { user: selectorUser, assistant: selectorAssistant },
    };
  };
})();
