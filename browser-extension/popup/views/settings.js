// Ajustes: credenciales de Supabase y sitios personalizados.
import { $, state, set, setStatus } from '../store.js';
import { loadProjects } from './project.js';
import { loadMembers } from './profile.js';

export function renderSites() {
  const ul = $('sites');
  const sites = state.customSites || [];
  ul.replaceChildren(...sites.map((s) => {
    const li = document.createElement('li');
    li.className = 'site';
    const name = document.createElement('span');
    name.textContent = s.host;
    const rm = document.createElement('button');
    rm.className = 'link';
    rm.textContent = 'quitar';
    rm.addEventListener('click', async () => {
      await set({ customSites: sites.filter((x) => x.host !== s.host) });
      await chrome.permissions.remove({ origins: [`https://${s.host}/*`] }).catch(() => {});
      renderSites();
    });
    li.append(name, rm);
    return li;
  }));
}

export function initSettings() {
  // El popup se cierra al perder el foco: lo que se escribe se guarda como borrador.
  $('supabaseUrl').value = state.supabaseUrl || state.draftUrl || '';
  $('supabaseKey').value = state.supabaseKey || state.draftKey || '';
  $('supabaseUrl').addEventListener('input', () => set({ draftUrl: $('supabaseUrl').value }));
  $('supabaseKey').addEventListener('input', () => set({ draftKey: $('supabaseKey').value }));

  $('saveSettings').addEventListener('click', async () => {
    const supabaseUrl = $('supabaseUrl').value.trim().replace(/\/+$/, '');
    const supabaseKey = $('supabaseKey').value.trim();
    if (!/^https:\/\/.+/.test(supabaseUrl) || !supabaseKey) { setStatus('Pon una URL https:// y la anon key.', 'err'); return; }
    if (/^sb_secret_/.test(supabaseKey)) { setStatus('Esa es la clave SECRETA. Usa la pública (sb_publishable_… o eyJ…).', 'err'); return; }
    if (!/\.supabase\.co$/.test(new URL(supabaseUrl).hostname) && !/^eyJ|^sb_publishable_/.test(supabaseKey)) { setStatus('Revisa la clave: debe empezar por sb_publishable_ o eyJ.', 'err'); return; }
    await set({ supabaseUrl, supabaseKey, draftUrl: null, draftKey: null });
    setStatus('Probando conexión…');
    await loadProjects();
    await loadMembers();
    if (!$('status').classList.contains('err')) { setStatus('Conectado a Supabase ✓ Ahora elige tu perfil y proyecto en Inicio.', 'ok'); }
  });

  $('addSite').addEventListener('click', async () => {
    const host = $('siteHost').value.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, '');
    const selectorUser = $('siteUser').value.trim();
    const selectorAssistant = $('siteAi').value.trim();
    const doneAttr = $('siteDone').value.trim();
    if (!/^[a-z0-9.-]+\.[a-z]{2,}$/.test(host) || !selectorUser || !selectorAssistant) {
      setStatus('Faltan el dominio o algún selector.', 'err');
      return;
    }
    try { document.querySelector(selectorUser); document.querySelector(selectorAssistant); }
    catch { setStatus('Un selector CSS no es válido.', 'err'); return; }
    // Debe pedirse directamente desde el clic (gesto del usuario).
    const granted = await chrome.permissions.request({ origins: [`https://${host}/*`] });
    if (!granted) { setStatus('Sin permiso para ese sitio.', 'err'); return; }
    const sites = (state.customSites || []).filter((s) => s.host !== host);
    sites.push({ host, selectorUser, selectorAssistant, ...(doneAttr ? { doneAttr } : {}) });
    await set({ customSites: sites });
    ['siteHost', 'siteUser', 'siteAi', 'siteDone'].forEach((id) => { $(id).value = ''; });
    await set({ drafts: { ...(state.drafts || {}), siteHost: '', siteUser: '', siteAi: '', siteDone: '' } });
    renderSites();
    setStatus(`Añadido ${host}. Recarga esa pestaña.`, 'ok');
  });
}
