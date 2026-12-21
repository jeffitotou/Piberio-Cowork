// Supabase (REST) para el popup: proyectos, miembros y prueba de conexión.
import { state } from './store.js';

async function sb(path, init = {}) {
  const base = (state.supabaseUrl || '').replace(/\/+$/, '');
  const res = await fetch(`${base}${path}`, {
    ...init,
    headers: {
      apikey: state.supabaseKey,
      Authorization: `Bearer ${state.supabaseKey}`,
      'Content-Type': 'application/json',
      ...(init.headers || {}),
    },
  });
  if (!res.ok) throw new Error(`${res.status} ${(await res.text()).slice(0, 160)}`);
  return res.status === 204 ? null : res.json();
}

export const hasConfig = () => !!(state.supabaseUrl && state.supabaseKey);

export const listProjects = () => sb('/rest/v1/projects?select=id,name,workspace_id&order=name.asc');
export const listMembers = () => sb('/rest/v1/members?select=id,slug,display_name,color,workspace_id&order=display_name.asc');

export const createMember = (m) =>
  sb('/rest/v1/members', { method: 'POST', headers: { Prefer: 'return=representation' }, body: JSON.stringify(m) });

export const updateMember = (slug, workspaceId, patch) => {
  const ws = workspaceId ? `&workspace_id=eq.${workspaceId}` : '';
  return sb(`/rest/v1/members?slug=eq.${encodeURIComponent(slug)}${ws}`, {
    method: 'PATCH', headers: { Prefer: 'return=representation' }, body: JSON.stringify(patch),
  });
};

export const slugify = (name) =>
  name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 32);
