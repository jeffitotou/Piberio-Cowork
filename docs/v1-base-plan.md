# Cowork Piberio v1.0 · Base multi-colaborador

Este documento cubre solo los puntos (a), (b) y (c). Nada de esto está ejecutado todavía.

## (a) Migración de base de datos

Archivo: `supabase/schema_v2.sql` (un solo paso, idempotente, en una transacción).

### Qué cambia

| Antes (v1) | Ahora (v2) |
|---|---|
| `author` solo `'yo'` o `'pablo'` | `author` es un texto libre (`a-z 0-9 _ -`), p. ej. `gabilu`, `marta` |
| No hay equipo | `workspaces` (salas). Se crea una llamada "Mi equipo" |
| Nombre de proyecto único global | Único por workspace; `projects.workspace_id` |
| Colaboradores fijos en el código | Tabla `members`: nombre, color y `last_seen_at` (online si < 2 min) |
| `ai_source` solo `claude`/`gemini` | Cualquier IA (`chatgpt`, `deepseek`, `antigravity`...) |
| Sin comprobación de instalación | `setup_check()` + `app_meta.schema_version` para "Probar conexión" |

Además: `messages.member_id` enlaza cada mensaje con su miembro, y un trigger crea al miembro la primera vez que llega un mensaje de un autor nuevo. Por eso **la extensión actual sigue funcionando sin tocarla**.

### Compatibilidad con #general y #chispas-unity

- No se borra, renombra ni reescribe ningún proyecto ni mensaje. Solo se añaden columnas.
- Todos los proyectos existentes pasan al workspace "Mi equipo".
- Se crean los miembros `yo` ("Yo", naranja) y `pablo` ("Pablo", azul) y los mensajes viejos se enlazan a ellos.
- `fingerprint` y `source_url` no cambian, así que no se duplicará nada al volver a sincronizar.
- Si ya hay proyectos, no se siembra ninguno nuevo.

### Plan de migración (lo que hace Gabilu)

1. **Antes:** en Supabase > Table Editor abre `messages` y `projects` y anota cuántas filas tiene cada una. Para tener copia, usa "Export to CSV" en `messages`.
2. Supabase > SQL Editor > New query. Pega TODO `schema_v2.sql` y pulsa Run.
3. Al final se ve una tabla resumen. `proyectos` y `mensajes` deben ser los números del paso 1, y `mensajes_sin_miembro` debe ser 0.
4. (Opcional) cambia "Yo" por tu nombre: `update public.members set display_name = 'Gabilu' where slug = 'yo';`
5. Abre la app y la extensión como siempre. Todo debe verse igual.
6. Si algo falla en el paso 2, no queda nada a medias (es una transacción). Dime el mensaje de error.

Nota de seguridad: quien tenga la anon key de tu Supabase se considera parte del equipo (puede leer, escribir y fijar mensajes, pero no editar ni borrar). Es el modelo BYO-Backend sin login. Un login por usuario sería otra fase.

## (b) Estructura de `browser-extension/`

```
browser-extension/
├─ manifest.json            (modificar: hosts nuevos, scripts en orden, background)
├─ background.js            (nuevo: service worker, insignia por pestaña, sitios personalizados)
├─ content.js               (reducir a arranque: elige adaptador y arranca el motor)
├─ core/
│  ├─ namespace.js          (crea window.AISync = { adapters: {}, cleaners: {} })
│  ├─ registry.js           (registerAdapter, findAdapter por hostname)
│  ├─ cleaners.js           (a11y, icons, timeTail, dedupeLead: los de hoy)
│  ├─ observer.js           (MutationObserver + debounce + baseline + estabilidad)
│  ├─ sender.js             (cola, fingerprint SHA-256, POST a Supabase, lastSync)
│  ├─ activity.js           (broadcast "working"/"idle")
│  └─ diagnostics.js        (informe de Diagnóstico)
├─ adapters/
│  ├─ README.md             (contrato, cómo añadir una IA)
│  ├─ claude.js
│  ├─ gemini.js
│  ├─ chatgpt.js            (chatgpt.com)
│  ├─ deepseek.js           (chat.deepseek.com)
│  └─ custom.js             (sitios tipo Antigravity: selectores que el usuario define en el popup)
└─ popup/
   ├─ popup.html / popup.css
   ├─ main.js               (arranque)
   ├─ api.js                (Supabase: proyectos, miembros, ping)
   ├─ store.js              (chrome.storage)
   └─ views/ tabs.js, project.js, profile.js, lastSync.js, diagnostics.js
```

Los content scripts de MV3 no admiten `import`, por eso van como scripts clásicos en orden dentro del `manifest.json` y comparten `window.AISync`. El popup sí usa módulos ES.

### Contrato del adaptador

Cada archivo de `adapters/` se registra así:

```js
AISync.registerAdapter({
  id: 'claude',                 // se guarda en messages.ai_source
  label: 'Claude',
  version: 1,                   // súbelo cuando cambien los selectores
  hosts: ['claude.ai'],         // hostnames donde aplica
  stableScans: 1,               // escaneos iguales antes de dar por terminada una respuesta
  cleaners: ['a11y', 'icons', 'dedupeLead'],   // de core/cleaners.js

  // CSS que devuelve todos los turnos (usuario y IA) en orden
  selector: '[data-testid="user-message"], [data-is-streaming]',

  // Chat vacío (/new): su primer mensaje sí se envía, el historial no
  isNewChatPath(pathname) { return pathname === '/new'; },

  // Clave de la conversación (por defecto origin + pathname)
  conversationKey(loc) { return loc.origin + loc.pathname; },

  // Convierte un elemento en mensaje, o null si no es un turno
  read(el) { return { role: 'user' | 'assistant', text: '...', complete: true }; },

  // Para el botón Diagnóstico: qué debería encontrarse en una página sana
  expect: { user: '[data-testid="user-message"]', assistant: '[data-is-streaming]' },
});
```

Reglas: un adaptador solo sabe de su web (no habla con Supabase ni con el popup); `read` no debe lanzar errores; la limpieza de texto se declara en `cleaners`, no se copia.

### Sitios personalizados (Antigravity y similares)

`adapters/custom.js` lee de `chrome.storage` una lista `{ host, selectorUser, selectorAssistant, doneAttr? }` que el usuario rellena en el popup. `background.js` pide el permiso del sitio (`optional_host_permissions`) y registra el script con `chrome.scripting.registerContentScripts`.

### Popup rediseñado

- Lista de pestañas abiertas de IAs compatibles, cada una con su estado (conectada, sin adaptador, sync apagado, error), tomado con `ping` a cada pestaña.
- Selector de proyecto (carga desde Supabase).
- Perfil: nombre y color (se guarda en `members`).
- Último sync con hora relativa.
- Botón **Diagnóstico**: la pestaña responde cuántos elementos encontró cada selector (usuario/IA), versión del adaptador y último error, y el popup lo muestra con un botón "Copiar informe" para pegarlo en una issue.

## (c) Archivos de `desktop-app/` antes del build

**Hallazgos a corregir primero (importantes para open source):**
- `.gitignore` no incluye `.env`: hay que añadirlo (hoy `.env` con la key podría subirse).
- `.env.example` y `src/services/supabase.ts` (`DEFAULT_URL`) tienen la URL real de vuestro proyecto: hay que dejarlas vacías.
- `tauri.conf.json` tiene `"csp": null`: poner una CSP que solo permita `https://*.supabase.co` y `wss://*.supabase.co`.

### Crear

| Archivo | Para qué |
|---|---|
| `src/components/setup/SetupWizard.tsx` | Contenedor de los 4 pasos con barra de progreso |
| `src/components/setup/StepLink.tsx` | Paso 1: enlace a Supabase y cómo crear el proyecto |
| `src/components/setup/StepSql.tsx` | Paso 2: botón "Copiar SQL listo" |
| `src/components/setup/StepCredentials.tsx` | Paso 3: pegar URL y anon key |
| `src/components/setup/StepTest.tsx` + `CheckRow.tsx` | Paso 4: "Probar conexión" con checks verdes |
| `src/services/setupCheck.ts` | Llama a `setup_check()` y abre un canal Realtime de prueba |
| `src/services/config.ts` | Guardar/leer URL y key en local, sin valores por defecto |
| `src/services/members.ts` | Leer miembros, editar perfil, marcar `last_seen_at` |
| `src/services/identity.ts` | Quién soy en este PC (slug guardado en local) |
| `src/hooks/useMembers.ts` | Miembros en vivo (Realtime) |
| `src/hooks/useVisibleMembers.ts` | Qué colaboradores se ven en pantalla (se recuerda) |
| `src/components/MemberPicker.tsx` | Elegir y fijar columnas visibles |
| `src/components/MemberAvatar.tsx` | Avatar con color e indicador online |
| `src/components/ProfileDialog.tsx` | Editar mi nombre y color |
| `src/utils/aiSources.ts` | Etiqueta y degradado por IA, con valor por defecto para IAs nuevas |
| `.env.example` (reescribir) | Variables vacías, para desarrollo |
| `scripts/hash-exe.mjs` | Calcula el SHA-256 del instalador `.exe` |
| `../LICENSE` (MIT), `../CONTRIBUTING.md` | Archivos de GitHub |
| `../.github/workflows/release.yml` (opcional) | Compila el `.exe` y publica el hash |

### Modificar

| Archivo | Cambio |
|---|---|
| `src/types.ts` | `Author` y `AiSource` pasan a `string`; añadir `Member` y `Workspace` |
| `src/services/supabase.ts` | Quitar `DEFAULT_URL`; usar `config.ts` |
| `src/services/api.ts` | Filtrar por workspace; funciones de miembros |
| `src/App.tsx` | Mostrar `SetupWizard` si no hay config; quitar "yo/pablo" fijo |
| `src/components/SetupScreen.tsx` | Eliminar (lo reemplaza el asistente) |
| `src/components/SplitView.tsx` | De 2 columnas a N, con anchos redimensionables |
| `src/components/MessageColumn.tsx` | Recibe un `Member` en lugar de `"yo" \| "pablo"` |
| `src/components/Sidebar.tsx` | Lista dinámica de miembros con presencia y color |
| `src/components/RightPanel.tsx`, `MessageItem.tsx`, `TopBar.tsx` | Nombre y color desde `Member`; botón de elegir colaboradores |
| `src/hooks/useMessages.ts` | `lastSeen` por miembro (hoy fijo a yo/pablo) |
| `src/hooks/useActivity.ts` | Sin cambios de lógica; tipos de autor a `string` |
| `src/utils/clipboard.ts` | Quitar `AUTHOR_LABEL` fijo; mover etiquetas de IA a `aiSources.ts` |
| `src/utils/soundEffects.ts` | `pablo` pasa a `other` (tono según el miembro) |
| `vite.config.ts` | Permitir importar `../supabase/schema_v2.sql?raw` para el botón de copiar |
| `package.json` | Scripts `typecheck`, `build`, `tauri:build`, `hash`; versión 1.0.0 |
| `src-tauri/tauri.conf.json` | CSP, versión, objetivo `nsis` |
| `.gitignore` | Añadir `.env` y `.env.*` (menos `.env.example`) |
| `../README.md` | Instalación, SmartScreen, hash SHA-256 |

### Comandos de build (para después)

```
cd desktop-app
npm install
npm run build          # comprueba tipos y compila la interfaz
npm run tauri build    # genera el instalador .exe en src-tauri/target/release/bundle/nsis/
npm run hash           # imprime el SHA-256 del .exe
```

## Orden propuesto de los hilos siguientes

1. Pilar 2: asistente de configuración y config local (incluye los 3 hallazgos de seguridad).
2. Pilar 3: adaptadores y popup.
3. Pilar 4: split view de N colaboradores.
4. Release: LICENSE, CONTRIBUTING, README, scripts y build.
