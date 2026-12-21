// Selector de proyecto (carga desde Supabase).
import { $, state, set, setStatus } from '../store.js';
import { hasConfig, listProjects } from '../api.js';

export let projects = [];

export async function loadProjects() {
  if (!hasConfig()) return;
  const sel = $('project');
  sel.disabled = true;
  try {
    projects = await listProjects();
    sel.replaceChildren(new Option('— Elige un proyecto —', ''));
    for (const p of projects) sel.add(new Option(`#${p.name.replace(/^#/, '')}`, p.id));
    sel.value = projects.some((p) => p.id === state.projectId) ? state.projectId : '';
    if (!sel.value && state.projectId) await set({ projectId: null, projectName: null }); // ya no existe
    setStatus('');
  } catch (e) {
    setStatus(`No pude cargar proyectos: ${e.message}`, 'err');
  } finally {
    sel.disabled = false;
  }
}

export const currentWorkspace = () => projects.find((p) => p.id === state.projectId)?.workspace_id || projects[0]?.workspace_id || null;

export function initProject() {
  $('project').addEventListener('change', () => {
    const sel = $('project');
    set({
      projectId: sel.value || null,
      projectName: sel.value ? sel.selectedOptions[0].text.replace(/^#/, '') : null,
    });
  });
  $('refreshProjects').addEventListener('click', loadProjects);
}
