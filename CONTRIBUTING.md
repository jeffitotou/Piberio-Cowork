# Cómo contribuir

¡Gracias por ayudar! Este proyecto es self-hosted: cada equipo usa su propio Supabase.

## Preparar el entorno
- Node.js LTS, y Rust (https://rustup.rs) solo si vas a compilar el instalador.
- `cd desktop-app && npm install`
- Copia `.env.example` a `.env` y rellénalo con TU proyecto de Supabase (solo para `npm run dev`). **Nunca subas `.env`.**

## Estructura
- `supabase/schema_v2.sql`: base de datos (un solo paso, idempotente).
- `desktop-app/`: app de escritorio (Tauri + React + Vite + Tailwind).
- `browser-extension/`: extensión MV3. Una IA nueva = un archivo en `adapters/` (lee `adapters/README.md`).

## Antes de abrir un Pull Request
1. `cd desktop-app && npm run build` debe terminar sin errores.
2. Prueba la extensión cargándola descomprimida y usa el botón **Diagnóstico** del popup.
3. No incluyas claves, URLs de tu Supabase ni datos de chats.
4. Un PR = un cambio. Explica qué cambia y por qué, en español o inglés.

## Reportar que una web dejó de capturar
Abre una issue y pega el informe del botón **Diagnóstico** (popup > Copiar informe).

Al contribuir aceptas que tu aporte se publique bajo la licencia MIT del proyecto.
