// Perfil: quién soy (author = slug estable), nombre visible y color.
import { $, state, set, setStatus } from '../store.js';
import { hasConfig, listMembers, createMember, updateMember, slugify } from '../api.js';
import { currentWorkspace } from './project.js';

const NEW = '__new__';
let members = [];

function fillForm() {
  const sel = $('member').value;
  const form = $('profileForm');
  if (sel === NEW) {
    form.hidden = false;
    $('profileName').value = '';
    $('profileName').focus();
    return;
  }
  const m = members.find((x) => x.slug === sel);
  form.hidden = !m;
  if (m) { $('profileName').value = m.display_name; $('profileColor').value = m.color; }
}

export async function loadMembers() {
  if (!hasConfig()) return;
  const sel = $('member');
  try {
    members = await listMembers();
  } catch (e) {
    setStatus(`No pude cargar perfiles: ${e.message}`, 'err');
    return;
  }
  sel.replaceChildren(new Option('— Elige quién eres —', ''));
  for (const m of members) sel.add(new Option(m.display_name, m.slug));
  // Un autor guardado que aún no tiene fila en members (se crea con su primer mensaje).
  if (state.author && !members.some((m) => m.slug === state.author)) sel.add(new Option(state.author, state.author));
  sel.add(new Option('＋ Nuevo perfil…', NEW));
  sel.value = state.author || '';
  fillForm();
}

export function initProfile() {
  $('member').addEventListener('change', async () => {
    const v = $('member').value;
    if (v !== NEW) await set({ author: v || null });
    fillForm();
  });

  $('saveProfile').addEventListener('click', async () => {
    const name = $('profileName').value.trim();
    const color = $('profileColor').value;
    if (!name) { setStatus('Pon un nombre.', 'err'); return; }
    try {
      const isNew = $('member').value === NEW;
      let slug = state.author;
      if (isNew) {
        slug = slugify(name);
        if (!slug) { setStatus('Ese nombre no sirve; usa letras o números.', 'err'); return; }
        const existing = members.find((m) => m.slug === slug);
        if (existing) await updateMember(slug, existing.workspace_id, { display_name: name, color });
        else await createMember({ slug, display_name: name, color, ...(currentWorkspace() ? { workspace_id: currentWorkspace() } : {}) });
        await set({ author: slug });
      } else {
        const m = members.find((x) => x.slug === slug);
        if (m) await updateMember(slug, m.workspace_id, { display_name: name, color });
        else await createMember({ slug, display_name: name, color, ...(currentWorkspace() ? { workspace_id: currentWorkspace() } : {}) });
      }
      await set({ displayName: name, color });
      setStatus('Perfil guardado ✓', 'ok');
      await loadMembers();
    } catch (e) {
      setStatus(`No pude guardar el perfil: ${e.message}`, 'err');
    }
  });
}
