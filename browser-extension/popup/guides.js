// ─────────────────────────────────────────────────────────────
//  Enlaces y videos de las guías. EDITA ESTE ARCHIVO para agregar tus videos.
//
//  Para poner un video: pega su enlace entre las comillas de VIDEOS.
//    - YouTube:  'https://www.youtube.com/watch?v=XXXXXXXXXXX'
//    - Archivo:  'https://tu-sitio.com/video.mp4'  (.mp4 o .webm)
//  Mientras esté vacío ('') se muestra la animación explicativa.
//  Después de editar, en brave://extensions pulsa "Recargar" en AI Sync.
// ─────────────────────────────────────────────────────────────
export const VIDEOS = {
  supabase: '',   // Paso 1: crear cuenta y proyecto en Supabase
  sql: '',        // Paso 2: copiar y ejecutar el SQL
  keys: '',       // Paso 3: copiar la URL y la clave pública
  ajustes: '',    // Paso 4: pegar los datos en esta extensión
  ias: '',        // Paso 5: abrir tus IAs y encender la sincronización
};

export const LINKS = {
  supabaseNew: 'https://supabase.com/dashboard/new',
  supabaseSql: 'https://supabase.com/dashboard/project/_/sql/new',
  supabaseKeys: 'https://supabase.com/dashboard/project/_/settings/api-keys',
  supabaseApi: 'https://supabase.com/dashboard/project/_/settings/api',
  claude: 'https://claude.ai/new',
  gemini: 'https://gemini.google.com/app',
  chatgpt: 'https://chatgpt.com/',
  deepseek: 'https://chat.deepseek.com/',
};

// Colores de las IAs (los mismos del logo).
export const AI_META = {
  'claude.ai':            { name: 'Claude',   color: '#ff7b54', letter: 'C' },
  'gemini.google.com':    { name: 'Gemini',   color: '#4e8cff', letter: 'G' },
  'chatgpt.com':          { name: 'ChatGPT',  color: '#10a37f', letter: 'GPT' },
  'chat.deepseek.com':    { name: 'DeepSeek', color: '#4d6bfe', letter: 'D' },
};

// Pasos de la guía. `scene` dibuja la animación (ventana falsa + cursor que hace clic).
export const STEPS = [
  {
    id: 'supabase', video: 'supabase', title: 'Crea tu cuenta y tu proyecto en Supabase',
    why: 'Supabase es tu base de datos gratis y privada: ahí se guardan los chats que compartes.',
    scene: { url: 'supabase.com/dashboard/new', lines: ['Create a new project', 'Name:  mi-equipo', 'Region: la más cercana'], button: 'Create new project' },
    actions: [{ kind: 'open', label: 'Abrir Supabase', url: 'supabaseNew' }],
    todo: ['Entra con tu correo o con GitHub.', 'Ponle un nombre (por ejemplo "mi-equipo") y una contraseña.', 'Pulsa «Create new project» y espera 1–2 minutos.'],
  },
  {
    id: 'sql', video: 'sql', title: 'Prepara la base de datos (un solo pegado)',
    why: 'Este texto crea las tablas donde se guardan proyectos y mensajes.',
    scene: { url: 'supabase.com/…/sql/new', lines: ['SQL Editor', '-- pega aquí (Ctrl+V)', 'create table projects …'], button: 'Run' },
    actions: [{ kind: 'copySql', label: 'Copiar el SQL' }, { kind: 'open', label: 'Abrir el editor SQL', url: 'supabaseSql' }],
    todo: ['Pulsa «Copiar el SQL» (aquí arriba).', 'Abre el editor SQL, pega con Ctrl+V.', 'Pulsa el botón verde «Run». Debe decir «Success».'],
  },
  {
    id: 'keys', video: 'keys', title: 'Copia la URL y la clave pública',
    why: 'Son las dos «llaves» para que la extensión hable con tu Supabase.',
    scene: { url: 'supabase.com/…/settings/api-keys', lines: ['Publishable key', 'sb_publishable_…', 'Project URL  https://xxxx.supabase.co'], button: 'Copy' },
    actions: [{ kind: 'open', label: 'Abrir API Keys (clave)', url: 'supabaseKeys' }, { kind: 'open', label: 'Abrir Data API (URL)', url: 'supabaseApi' }],
    todo: ['Clave pública: empieza por «sb_publishable_» o «eyJ». Cópiala.', 'La URL termina en «.supabase.co». Cópiala también.', '⚠ NUNCA uses la clave «secret».'],
  },
  {
    id: 'ajustes', video: 'ajustes', title: 'Pega los datos en esta extensión',
    why: 'Así la extensión queda conectada a tu Supabase.',
    scene: { url: 'AI Sync · Ajustes', lines: ['SUPABASE_URL  https://…', 'SUPABASE_ANON_KEY  ••••••', ''], button: 'Guardar y probar' },
    actions: [{ kind: 'goto', label: 'Ir a Ajustes', tab: 'ajustes' }],
    todo: ['Pulsa «Ir a Ajustes».', 'Pega la URL y la clave pública.', 'Pulsa «Guardar y probar». Debe decir «Conectado ✓».'],
  },
  {
    id: 'ias', video: 'ias', title: 'Abre tus IAs y enciende la sincronización',
    why: 'Con una IA abierta, la extensión copia sus mensajes a tu proyecto.',
    scene: { url: 'claude.ai', lines: ['Hola, ¿en qué te ayudo?', '', ''], button: 'Sync ON' },
    actions: [
      { kind: 'open', label: 'Claude', url: 'claude', ai: 'claude.ai' },
      { kind: 'open', label: 'Gemini', url: 'gemini', ai: 'gemini.google.com' },
      { kind: 'open', label: 'ChatGPT', url: 'chatgpt', ai: 'chatgpt.com' },
      { kind: 'open', label: 'DeepSeek', url: 'deepseek', ai: 'chat.deepseek.com' },
      { kind: 'goto', label: 'Volver al Inicio', tab: 'inicio' },
    ],
    todo: ['Abre una IA y entra a tu cuenta.', 'En «Inicio» elige tu perfil y tu proyecto.', 'Enciende el interruptor de arriba. ¡Listo!'],
  },
];
