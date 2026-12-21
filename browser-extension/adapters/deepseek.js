// Adaptador de chat.deepseek.com  (nuevo: sin probar en vivo)
// DeepSeek usa clases generadas; si dejan de funcionar, el botón Diagnóstico lo
// dirá y basta con cambiar los selectores de aquí (o usar un "sitio personalizado").
(() => {
  'use strict';
  const A = window.AISync;
  const USER = '[class*="fbb737a4"]';   // burbuja del usuario
  const AI = '.ds-markdown';            // respuesta de la IA
  A.registerAdapter({
    id: 'deepseek',
    label: 'DeepSeek',
    version: 1,
    hosts: ['chat.deepseek.com'],
    stableScans: 3, // sin flag fiable de "terminado": ~4.5 s sin cambios
    cleaners: ['a11y', 'icons'],
    selector: `${USER}, ${AI}`,
    isNewChatPath: (path) => path === '/' || path === '/a/chat',
    read(el) {
      if (el.matches(AI)) {
        if (el.parentElement?.closest(AI)) return null; // anidado
        // Con "Razonar" activo hay un bloque de pensamiento aparte: solo cuenta la respuesta final.
        return { role: 'assistant', text: A.textOf(el), complete: true };
      }
      if (el.matches(USER)) {
        if (el.querySelector(AI)) return null; // contenedor mayor, no la burbuja
        return { role: 'user', text: A.textOf(el), complete: true };
      }
      return null;
    },
    expect: { user: USER, assistant: AI },
  });
})();
