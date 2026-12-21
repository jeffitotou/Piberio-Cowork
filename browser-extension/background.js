// AI Sync Workspace · background.js (service worker)
//  - Insignia por pestaña (ON / ! / ERR) según el estado que informa content.js.
//  - Registro de content scripts para "sitios personalizados" (permiso opcional).
'use strict';

const BADGE = {
  ok:     { text: 'ON',  color: '#34d399' },
  off:    { text: '',    color: '#8b8fa3' },
  config: { text: '!',   color: '#fbbf24' },
  error:  { text: 'ERR', color: '#f87171' },
};

// Mismo orden que en manifest.json (los scripts clásicos comparten window.AISync).
const CUSTOM_JS = [
  'core/namespace.js', 'core/cleaners.js', 'core/registry.js', 'core/sender.js',
  'core/activity.js', 'core/observer.js', 'core/diagnostics.js',
  'adapters/custom.js', 'content.js',
];

chrome.runtime.onMessage.addListener((msg, sender) => {
  if (msg?.type !== 'tabState' || !sender.tab?.id) return;
  const b = BADGE[msg.state] || BADGE.off;
  chrome.action.setBadgeText({ tabId: sender.tab.id, text: b.text });
  chrome.action.setBadgeBackgroundColor({ tabId: sender.tab.id, color: b.color });
});

async function syncCustomScripts() {
  const { customSites = [] } = await chrome.storage.local.get('customSites');
  const existing = await chrome.scripting.getRegisteredContentScripts();
  const old = existing.filter((s) => s.id.startsWith('custom-')).map((s) => s.id);
  if (old.length) await chrome.scripting.unregisterContentScripts({ ids: old });

  const scripts = [];
  for (const site of customSites) {
    const origin = `https://${site.host}/*`;
    if (!(await chrome.permissions.contains({ origins: [origin] }))) continue;
    scripts.push({ id: `custom-${site.host}`, matches: [origin], js: CUSTOM_JS, runAt: 'document_idle' });
  }
  if (scripts.length) await chrome.scripting.registerContentScripts(scripts);
}

chrome.runtime.onInstalled.addListener(syncCustomScripts);
chrome.runtime.onStartup.addListener(syncCustomScripts);
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && changes.customSites) syncCustomScripts();
});
