<p align="center">
  <img src="docs/images/logo.png" alt="Cowork Piberio" width="120">
</p>

<h1 align="center">Cowork Piberio</h1>

<p align="center">
  <b>Comparte en tiempo real tus chats de Claude, Gemini, ChatGPT y DeepSeek con tu equipo, organizados por proyecto.</b><br>
  Self-hosted · Sin APIs de pago · Tus datos en tu propio Supabase
</p>

<p align="center">
  <a href="https://github.com/jeffitotou/Piberio-Cowork/releases/latest"><img alt="Última versión" src="https://img.shields.io/github/v/release/jeffitotou/Piberio-Cowork"></a>
  <a href="LICENSE"><img alt="Licencia MIT" src="https://img.shields.io/badge/licencia-MIT-green"></a>
  <img alt="Windows" src="https://img.shields.io/badge/Windows-10%2F11-blue">
</p>

<p align="center">
  <a href="https://github.com/jeffitotou/Piberio-Cowork/releases/download/v1.0.1/AI-Sync-Extension-1.1.0.zip"><b>⬇️ Descargar la extensión (zip)</b></a>
  &nbsp;·&nbsp;
  <a href="https://github.com/jeffitotou/Piberio-Cowork/releases/latest"><b>⬇️ Descargar la app de Windows</b></a>
  &nbsp;·&nbsp;
  <a href="#3-instala-la-extensión-chrome-o-edge"><b>¿Cómo se instala?</b></a>
</p>

## Capturas

> Las capturas reales se añaden en `docs/images/` (ver [docs/images/README.md](docs/images/README.md)).

| Vista dividida | Extensión | Asistente de configuración |
|---|---|---|
| ![Vista dividida](docs/images/split-view.png) | ![Extensión](docs/images/extension-popup.png) | ![Asistente](docs/images/setup-wizard.png) |


Comparte en tiempo real tus chats de Claude, Gemini, ChatGPT, DeepSeek y más con tu equipo, organizados por proyecto. **Self-hosted**: tus datos viven en TU Supabase (plan gratis). Sin APIs de pago, sin servidores nuestros.

Tres piezas: `supabase/` (base de datos), `browser-extension/` (captura los chats) y `desktop-app/` (app de Windows).

## Instalación paso a paso (sin ser técnico)

### 1. Crea tu base de datos (una sola persona del equipo)
1. Entra a https://supabase.com, crea una cuenta y un **New project** (plan Free).
2. Abre el proyecto > **SQL Editor** > **New query**.
3. Abre la app (paso 2), usa el botón **Copiar SQL listo**, pégalo y pulsa **Run**. (También puedes pegar el contenido de `supabase/schema_v2.sql`.)
4. Ve a **Project Settings > API** y copia **Project URL** y **anon public key**. Compártelas con tu equipo por un canal privado.

### 2. Instala la app de Windows
1. Descarga `AI Sync Workspace_x.y.z_x64-setup.exe` desde **Releases** de este repositorio.
2. Ábrelo. Windows puede mostrar *"Windows protegió su PC"* (ver nota SmartScreen abajo).
3. Al abrir la app, el asistente te guía: enlace a Supabase, **Copiar SQL listo**, pegar URL y anon key, y **Probar conexión** (deben salir los checks verdes). La configuración se guarda solo en tu PC.
4. Elige tu nombre y color.

### 3. Instala la extensión (Chrome o Edge)
> **¿Por qué no está en la Chrome Web Store?** Porque la tienda cobra una cuota de desarrollador y este proyecto es gratuito y de código abierto. Por eso se instala a mano con un zip. Son 2 minutos y solo se hace una vez.

#### Paso a paso (Chrome o Edge en Windows)
1. **Descarga el zip:** [AI-Sync-Extension-1.1.0.zip](https://github.com/jeffitotou/Piberio-Cowork/releases/download/v1.0.1/AI-Sync-Extension-1.1.0.zip).
2. **Descomprímelo** en una carpeta que no vayas a borrar (por ejemplo `Documentos\AI-Sync-Extension`): clic derecho sobre el zip > *Extraer todo*. Si la quitas o la mueves, la extensión deja de funcionar.
3. Escribe `chrome://extensions` en la barra de direcciones (en Edge: `edge://extensions`) y pulsa Enter.
4. Activa el interruptor **Modo de desarrollador** (arriba a la derecha en Chrome; abajo a la izquierda en Edge).
5. Pulsa **Cargar descomprimida** y elige la carpeta donde extrajiste el zip: la que contiene el archivo `manifest.json` (no una carpeta de dentro).
6. **Fija el icono:** botón de puzle de la barra > chincheta junto a *AI Sync Workspace*.
7. **Configura:** abre el icono > *Ajustes* y pega **la URL y la clave pública de tu propio Supabase**:
   - URL: termina en `.supabase.co`.
   - Clave pública: empieza por `sb_publishable_` o `eyJ`.
   - ⚠️ **Nunca** uses la clave *secret* (`sb_secret_…`); la extensión la rechaza.
   - Cada equipo usa su propio Supabase (ver el paso 1 de arriba). No hay claves compartidas en este repositorio.
8. Elige tu perfil y proyecto, activa **Sync Active** y recarga la pestaña de claude.ai, gemini.google.com, chatgpt.com o chat.deepseek.com.

**Aviso de Chrome:** al abrir el navegador puede salir "Desactiva las extensiones en modo de desarrollador". Es normal con este método: ciérralo (no la desactives).

#### Cómo actualizar
Cuando salga una versión nueva: descarga el zip nuevo, extráelo **encima de la misma carpeta** (reemplazando archivos) y en `chrome://extensions` pulsa el botón de recargar (⟳) de *AI Sync Workspace*. Tus ajustes se conservan.

#### Para desarrolladores (desde el código)
1. Clona este repositorio y abre `chrome://extensions` (o `edge://extensions`).
2. Activa **Modo de desarrollador** > **Cargar descomprimida** > elige la carpeta `browser-extension/`.
3. En el popup pega la misma URL y anon key, elige tu perfil y proyecto, y activa **Sync Active**.
4. Abre claude.ai, gemini.google.com, chatgpt.com o chat.deepseek.com y **recarga la pestaña**. Para otras webs (p. ej. Antigravity) usa *sitios personalizados* en el popup.
5. Si una web cambia y deja de capturar: botón **Diagnóstico** > **Copiar informe** y abre una issue.

## SmartScreen y verificación del `.exe`
El instalador no está firmado con certificado de pago, así que Windows SmartScreen puede avisar. Si descargaste el `.exe` de la página oficial de Releases: **Más información > Ejecutar de todas formas**.

Para comprobar que no fue alterado, compara su huella SHA-256 con la publicada en la release. En PowerShell:

```powershell
Get-FileHash ".\AI Sync Workspace_1.0.0_x64-setup.exe" -Algorithm SHA256
```

Debe coincidir con la línea de `SHA256SUMS.txt` de la release. Si no coincide, no lo ejecutes.

## Usar la vista dividida
Arriba a la derecha, el botón con el icono de personas elige qué colaboradores ven en pantalla. El 📌 fija a quien no quieres que se oculte. Con 2 columnas puedes arrastrar el divisor; con 3 o más hay desplazamiento horizontal. Tu elección se recuerda en cada PC.

## Para desarrolladores: compilar
Requisitos: Node.js LTS y, para el instalador, [Rust](https://rustup.rs) + Microsoft C++ Build Tools + WebView2.

```bash
cd desktop-app
npm install
cp .env.example .env     # solo para desarrollo; rellena con tu Supabase
npm run dev              # app en el navegador (Vite)
npm run build            # comprueba tipos y genera dist/
npm run tauri dev        # app de escritorio en modo desarrollo
npm run tauri build      # instalador en src-tauri/target/release/bundle/nsis/
npm run hash             # SHA-256 del .exe (crea SHA256SUMS.txt)
```

## Publicar una nueva versión (actualizaciones dentro de la app)

La app avisa sola ("Actualización disponible") con las novedades y un botón **Instalar y reiniciar**.

**Una sola vez:** genera la clave de firma (`npx tauri signer generate -w "%USERPROFILE%\.tauri\aisync.key"` dentro de `desktop-app/`), pega la clave **pública** en `desktop-app/src-tauri/tauri.conf.json` (`plugins.updater.pubkey`) y guarda la privada fuera del proyecto. Nunca la subas a GitHub.

**Cada versión nueva:**
1. Escribe las novedades en `desktop-app/RELEASE_NOTES.md`.
2. Desde `desktop-app/`: `npm run release:publish -- 1.1.0` (cambia la versión, compila, firma y sube la release a GitHub; requiere GitHub CLI `gh`).
   - Sin publicar: `npm run release -- 1.1.0` deja el instalador y `latest.json` en `desktop-app/release/`.
3. Quienes ya tienen la app verán el aviso al abrirla (o en Ajustes → Buscar actualizaciones).

## Seguridad
Quien tenga la anon key de tu Supabase se considera parte del equipo (puede leer, escribir y fijar mensajes; no editar ni borrar). No publiques la key. Un login por usuario sería una fase futura.

## Licencia
MIT. Ver [LICENSE](LICENSE). Contribuir: [CONTRIBUTING.md](CONTRIBUTING.md).
