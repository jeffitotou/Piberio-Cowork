// Guía paso a paso: enlaces exactos, botones Copiar/Abrir, animación o video por paso.
import { $, state, set, setStatus } from '../store.js';
import { STEPS, VIDEOS, LINKS } from '../guides.js';
import { aiIcon } from './aiicon.js';

let goto = () => {};
export const bindGoto = (fn) => { goto = fn; };

const el = (tag, cls, text) => Object.assign(document.createElement(tag), { ...(cls ? { className: cls } : {}), ...(text != null ? { textContent: text } : {}) });

async function copySql() {
  const sql = await (await fetch(chrome.runtime.getURL('popup/schema.sql'))).text();
  await navigator.clipboard.writeText(sql);
  setStatus('SQL copiado ✓ Ahora pégalo en el editor SQL de Supabase (Ctrl+V) y pulsa Run.', 'ok');
}

function cursorSvg() {
  const ns = 'http://www.w3.org/2000/svg';
  const s = document.createElementNS(ns, 'svg');
  s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'cursor');
  const p = document.createElementNS(ns, 'path');
  p.setAttribute('d', 'M4 2l16 9-7 2-3 7z'); p.setAttribute('fill', '#fff'); p.setAttribute('stroke', '#000'); p.setAttribute('stroke-width', '1.5');
  s.append(p); return s;
}

function scene(sc) {
  const wrap = el('div', 'scene');
  const win = el('div', 'win');
  const bar = el('div', 'win-bar');
  bar.append(el('i'), el('i'), el('i'), el('span', '', sc.url));
  const body = el('div', 'win-body');
  sc.lines.filter(Boolean).forEach((l) => body.append(el('div', 'ln', l)));
  const btn = el('div', 'fake-btn', sc.button);
  btn.append(cursorSvg());
  body.append(btn);
  win.append(bar, body); wrap.append(win);
  return wrap;
}

function videoEl(url) {
  const yt = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]{11})/);
  if (yt) {
    const f = el('iframe');
    f.src = `https://www.youtube-nocookie.com/embed/${yt[1]}`;
    f.allow = 'accelerometer; encrypted-media; picture-in-picture'; f.allowFullscreen = true;
    return f;
  }
  const v = el('video'); v.src = url; v.controls = true; v.preload = 'metadata';
  return v;
}

function media(step) {
  const box = el('div', 'media');
  const url = VIDEOS[step.video];
  const tag = el('div', 'media-tag');
  if (url) {
    box.append(videoEl(url));
    const a = el('a', '', 'Abrir video ↗'); a.href = url; a.target = '_blank';
    tag.append(el('span', '', '🎬 Video de este paso'), a);
  } else {
    box.append(scene(step.scene));
    tag.append(el('span', '', '▶ Así se ve este paso (animación)'), el('span', '', 'Video: próximamente'));
  }
  box.append(tag);
  return box;
}

function action(a) {
  if (a.kind === 'open') {
    const link = el('a', 'btn btn-ghost'); link.href = a.ai ? LINKS[a.url] : LINKS[a.url]; link.target = '_blank';
    if (a.ai) link.append(aiIcon(a.ai));
    link.append(document.createTextNode(`${a.ai ? '' : '↗ '}${a.label}`));
    return link;
  }
  const b = el('button', a.kind === 'copySql' ? 'btn' : 'btn btn-ghost');
  b.textContent = a.kind === 'copySql' ? `📋 ${a.label}` : a.label;
  b.addEventListener('click', () => (a.kind === 'copySql' ? copySql() : goto(a.tab)));
  return b;
}

export function renderGuide() {
  const idx = Math.min(Math.max(state.guideStep || 0, 0), STEPS.length - 1);
  const done = state.guideDone || [];
  const step = STEPS[idx];

  $('guideDots').replaceChildren(...STEPS.map((s, i) => {
    const d = el('button', `dot-step${done.includes(s.id) ? ' done' : ''}${i === idx ? ' cur' : ''}`);
    d.title = `Paso ${i + 1}: ${s.title}`;
    d.addEventListener('click', () => set({ guideStep: i }).then(renderGuide));
    return d;
  }));

  const card = el('div', 'card');
  const head = el('div', 'step-head');
  head.append(el('div', 'step-num', String(idx + 1)), el('h2', '', step.title));
  const todo = el('ol', 'todo');
  step.todo.forEach((t) => todo.append(el('li', '', t)));
  const actions = el('div', 'actions');
  step.actions.forEach((a) => actions.append(action(a)));

  const nav = el('div', 'step-nav');
  const prev = el('button', 'btn btn-ghost', '← Anterior'); prev.disabled = idx === 0;
  prev.addEventListener('click', () => set({ guideStep: idx - 1 }).then(renderGuide));
  const next = el('button', 'btn btn-ok', idx === STEPS.length - 1 ? '¡Terminé! ✓' : 'Listo, siguiente →');
  next.addEventListener('click', async () => {
    await set({ guideDone: [...new Set([...done, step.id])], guideStep: Math.min(idx + 1, STEPS.length - 1) });
    if (idx === STEPS.length - 1) goto('inicio'); else renderGuide();
  });
  nav.append(prev, next);

  card.append(head, el('p', 'why', step.why), media(step), todo, actions, nav);
  $('guideBody').replaceChildren(card);
}
