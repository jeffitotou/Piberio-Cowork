// AI Sync · core/cleaners.js
// Reglas de limpieza de texto reutilizables. Un adaptador las pide por nombre
// en `cleaners: ['a11y', 'icons', 'dedupeLead']`.
(() => {
  'use strict';
  const A = window.AISync;

  // Claude y Gemini añaden encabezados ocultos de accesibilidad al texto
  // ("Claude respondió:", "Tú dijiste", ...). No son parte del mensaje.
  const A11Y_RE =
    /^\s*(Claude respondi[oó]|Claude said|You said|T[uú] dijiste|Dijiste|Gemini said|Gemini dijo|ChatGPT said|ChatGPT dijo|Show thinking|Mostrar razonamiento)\s*(?::\s*|\n+\s*)/i;

  // Gemini pinta iconos Material como texto ("thumb_up thumb_down refresh content_copy more_horiz").
  const ICON_WORDS = 'thumb_up|thumb_down|refresh|content_copy|more_horiz|more_vert|volume_up|share|edit|flag|sync|download|upload|export_notes|check|close';
  const ICON_TAIL_RE = new RegExp('(?:\\s*\\b(?:' + ICON_WORDS + ')\\b)+\\s*$', 'i');
  // Claude a veces deja al final un pie con hora ("▌▌▌ ahora 6:56 p.m.").
  const TIME_TAIL_RE = /[\s\u2580-\u259F|·•]*\b(?:ahora|now)\s+\d{1,2}:\d{2}\s*(?:[ap]\.?\s?m\.?)?\s*$/iu;

  A.cleaners.a11y = (text) => {
    let t = text, prev;
    do { prev = t; t = t.replace(A11Y_RE, ''); } while (t !== prev); // por si vienen apilados
    return t.trim();
  };

  A.cleaners.icons = (text) => text.replace(TIME_TAIL_RE, '').replace(ICON_TAIL_RE, '').trim();

  // Claude a veces antepone un resumen que repite el inicio de la respuesta
  // ("Todo bien, gracias.\n\nTodo bien, gracias. ¿Y tú...?"). Solo se aplica a
  // respuestas de la IA: si la primera línea es prefijo del resto, se descarta.
  A.cleaners.dedupeLead = (text) => {
    const m = /^([^\n]{2,200})\n\s*\n([\s\S]+)$/.exec(text);
    if (m && m[2].trimStart().startsWith(m[1].trim())) return m[2].trim();
    return text;
  };
})();
