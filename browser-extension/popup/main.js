import { $, state, load, set, onState } from './store.js';
import { renderTabs } from './views/tabs.js';
import { initProject, loadProjects } from './views/project.js';
import { initProfile, loadMembers } from './views/profile.js';
import { renderLastSync, initLastSync } from './views/lastSync.js';
import { initDiagnostics } from './views/diagnostics.js';
import { initSettings, renderSites } from './views/settings.js';
import { renderGuide, bindGoto } from './views/guide.js';
import { aiIcon } from './views/aiicon.js';
import { LINKS } from './guides.js';

const TABS = ['inicio', 'guia', 'ajustes'];
const configured = () => !!(state.supabaseUrl && state.supabaseKey);

// ── Navegación (se recuerda la última pestaña) ──
function showTab(name) {
  if (!TABS.includes(name)) name = 'inicio';
  TABS.forEach((t) => { $(`p-${t}`).hidden = t !== name; });
  document.querySelectorAll('.nav-btn').forEach((b) => {
    const on = b.dataset.tab === name;
    b.classList.toggle('on', on); b.setAttribute('aria-selected', on);
  });
  if (state.uiTab !== name) set({ uiTab: name });
  if (name === 'guia') renderGuide();
}
bindGoto(showTab);

// ── Tema ──
function applyTheme() {
  const t = state.theme || 'auto';
  if (t === 'auto') document.documentElement.removeAttribute('data-theme');
  else document.documentElement.dataset.theme = t;
  document.querySelectorAll('[data-theme-set]').forEach((b) => b.classList.toggle('on', b.dataset.themeSet === t));
}

// ── Interruptor general + lista de verificación ──
function renderToggle() {
  $('syncActive').checked = !!state.syncActive;
  const hint = $('syncHint');
  const ready = configured() && state.author && state.projectId;
  hint.className = `hint-top${state.syncActive && ready ? ' on' : ''}`;
  hint.textContent = !state.syncActive ? 'Sincronización apagada'
    : !ready ? 'Encendida, pero falta configurar' : `Enviando a #${state.projectName}`;
}

function renderChecklist() {
  const items = [
    { ok: configured(), title: 'Supabase', okText: 'Conectado', todoText: 'Toca para conectar', go: () => showTab(configured() ? 'ajustes' : 'guia') },
    { ok: !!state.author, title: 'Perfil', okText: state.displayName || state.author || '', todoText: 'Elige quién eres', go: () => $('member').focus() },
    { ok: !!state.projectId, title: 'Proyecto', okText: `#${state.projectName}`, todoText: 'Elige un proyecto', go: () => $('project').focus() },
  ];
  $('checklist').replaceChildren(...items.map((i) => {
    const b = document.createElement('button');
    b.className = `check ${i.ok ? 'ok' : 'todo'}`;
    const t = document.createElement('b'); t.textContent = i.title;
    const s = document.createElement('small'); s.textContent = i.ok ? i.okText : i.todoText;
    b.append(t, s);
    b.addEventListener('click', i.go);
    return b;
  }));
  $('setupBanner').hidden = configured();
}

function renderChips() {
  const defs = [['claude.ai', 'Claude', 'claude'], ['gemini.google.com', 'Gemini', 'gemini'], ['chatgpt.com', 'ChatGPT', 'chatgpt'], ['chat.deepseek.com', 'DeepSeek', 'deepseek']];
  $('aiLinks').replaceChildren(...defs.map(([host, name, key]) => {
    const a = document.createElement('a');
    a.className = 'chip'; a.href = LINKS[key]; a.target = '_blank';
    a.append(aiIcon(host), document.createTextNode(`Abrir ${name}`));
    return a;
  }));
}

// ── Borradores: lo escrito no se pierde si el popup se cierra ──
function initDrafts() {
  const drafts = state.drafts || {};
  document.querySelectorAll('[data-draft]').forEach((inp) => {
    if (drafts[inp.id]) inp.value = drafts[inp.id];
    inp.addEventListener('input', () => set({ drafts: { ...(state.drafts || {}), [inp.id]: inp.value } }));
  });
}

if (new URLSearchParams(location.search).has('full')) document.body.classList.add('full');

(async () => {
  await load();
  applyTheme();
  document.querySelectorAll('.nav-btn').forEach((b) => b.addEventListener('click', () => showTab(b.dataset.tab)));
  document.querySelectorAll('[data-theme-set]').forEach((b) => b.addEventListener('click', () => set({ theme: b.dataset.themeSet }).then(applyTheme)));
  $('startGuide').addEventListener('click', () => showTab('guia'));
  $('goGuide').addEventListener('click', (e) => { e.preventDefault(); showTab('guia'); });
  $('openTab').addEventListener('click', () => chrome.tabs.create({ url: chrome.runtime.getURL('popup/popup.html?full=1') }));
  $('syncActive').addEventListener('change', () => set({ syncActive: $('syncActive').checked }));

  const refresh = () => { renderToggle(); renderLastSync(); renderChecklist(); };
  onState(refresh);

  initProject(); initProfile(); initLastSync(); initDiagnostics(); initSettings(); initDrafts();
  renderChips(); refresh(); renderSites();
  showTab(state.uiTab || (configured() ? 'inicio' : 'guia'));
  await renderTabs();
  setInterval(renderTabs, 3000);       // estado por pestaña casi en vivo
  await loadProjects();
  await loadMembers();
})();
