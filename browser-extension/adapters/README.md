# Adaptadores

Un adaptador es lo único que sabe cómo es el HTML de una web de IA. Si una web
cambia su diseño y deja de sincronizar, normalmente solo hay que tocar su archivo.

## Contrato

```js
AISync.registerAdapter({
  id: 'claude',            // se guarda en messages.ai_source
  label: 'Claude',
  version: 1,              // súbelo cuando cambien los selectores
  hosts: ['claude.ai'],
  stableScans: 1,          // escaneos iguales antes de dar por terminada una respuesta
  cleaners: ['a11y', 'icons', 'dedupeLead'],   // ver core/cleaners.js
  attributes: [],          // atributos extra que conviene vigilar (opcional)
  selector: '...',         // CSS que devuelve TODOS los turnos (usuario e IA) en orden
  isNewChatPath(pathname) { return pathname === '/new'; },   // chat vacío
  conversationKey(loc) { return loc.origin + loc.pathname; }, // opcional
  read(el) { return { role: 'user' | 'assistant', text: AISync.textOf(el), complete: true }; },
  expect: { user: '...', assistant: '...' },   // lo que usa el botón Diagnóstico
});
```

Reglas:
- Un adaptador no habla con Supabase ni con el popup.
- `read` devuelve el texto **sin limpiar**; la limpieza se declara en `cleaners`.
- `read` devuelve `null` si el elemento no es un turno. No debe lanzar errores.
- `dedupeLead` solo se aplica a respuestas de la IA.

## Añadir una IA nueva

1. Copia `claude.js` a `adapters/miia.js` y ajusta `id`, `hosts`, `selector`, `read` y `expect`.
2. En `manifest.json` añade el archivo en `content_scripts[0].js` (antes de `content.js`)
   y el host en `host_permissions` y `matches`.
3. Recarga la extensión y usa **Diagnóstico** en el popup para comprobar que ve los mensajes.

Sin tocar código: en el popup, **Ajustes > Sitios personalizados** permite añadir un
sitio dando solo los selectores CSS (ver `custom.js`).
