// VIDEOS DE LAS GUÍAS
// Para añadir un video: pon su dirección entre las comillas de la guía que quieras.
// Acepta:
//   - Un archivo dentro de la app: copia el .mp4 a desktop-app/public/videos/ y escribe "/videos/mi-video.mp4"
//   - Un enlace directo a .mp4 / .webm (https://...)
//   - Un enlace de YouTube o Vimeo (https://youtu.be/... o https://www.youtube.com/watch?v=...)
// Si lo dejas vacío ("") la guía muestra su animación y un aviso de "video próximamente".
export const GUIDE_VIDEOS: Record<string, string> = {
  "setup-1-crear": "",        // Web: crear el proyecto en Supabase
  "setup-2-sql": "",          // Web + app: copiar el SQL y ejecutarlo
  "setup-3-claves": "",       // Web + app: copiar URL y clave y pegarlas
  "setup-4-probar": "",       // App: probar la conexión
  "borrar-proyectos": "",     // Web + app: dar permiso para borrar
  "ias-instalar-app": "",     // Navegador: instalar una IA como app (Chrome/Edge/Brave)
  "ias-ventana-propia": "",   // App: abrir una IA en ventana propia
};
