// AI Sync · core/registry.js
// Registro de adaptadores y lectura de mensajes con su limpieza.
(() => {
  'use strict';
  const A = window.AISync;

  A.textOf = (el) => (el?.innerText ?? el?.textContent ?? '').replace(/\u00a0/g, ' ').trim();

  // DOM -> Markdown: conserva listas numeradas/viñetas (anidadas), negritas,
  // cursivas, encabezados, citas, código, enlaces y tablas. `A.textOf` sigue
  // siendo el texto plano (se usa para la huella y la estabilidad).
  const SKIP = new Set(['BUTTON', 'SVG', 'STYLE', 'SCRIPT', 'NOSCRIPT', 'MAT-ICON', 'TEXTAREA', 'INPUT']);
  const skipEl = (n) => SKIP.has(n.tagName.toUpperCase()) || n.getAttribute('aria-hidden') === 'true' || n.hasAttribute('hidden');
  const wrap = (s, m) => {
    const t = s.trim();
    return t ? s.match(/^\s*/)[0] + m + t + m + s.match(/\s*$/)[0] : s;
  };

  function inline(node) {
    let out = '';
    for (const c of node.childNodes) out += walk(c);
    return out;
  }

  function listMd(el, depth) {
    const ordered = el.tagName === 'OL';
    let n = ordered ? (parseInt(el.getAttribute('start'), 10) || 1) : 0;
    const pad = '   '.repeat(depth);
    const lines = [];
    for (const li of el.children) {
      if (li.tagName !== 'LI') continue;
      let head = '';
      const nested = [];
      for (const c of li.childNodes) {
        if (c.nodeType === 1 && (c.tagName === 'UL' || c.tagName === 'OL')) nested.push(listMd(c, depth + 1));
        else head += walk(c);
      }
      head = head.trim().replace(/\n{2,}/g, '\n').replace(/\n/g, '\n' + pad + '   ');
      lines.push(pad + (ordered ? `${n++}. ` : '- ') + head);
      for (const sub of nested) lines.push(sub);
    }
    return lines.join('\n');
  }

  function tableMd(el) {
    const rows = [...el.querySelectorAll('tr')].map((tr) =>
      [...tr.children].map((c) => inline(c).trim().replace(/\|/g, '\\|').replace(/\n+/g, ' ')));
    if (!rows.length) return '';
    const cols = Math.max(...rows.map((r) => r.length));
    const fix = (r) => '| ' + Array.from({ length: cols }, (_, i) => r[i] || ' ').join(' | ') + ' |';
    return [fix(rows[0]), '|' + ' --- |'.repeat(cols), ...rows.slice(1).map(fix)].join('\n');
  }

  function walk(node) {
    if (node.nodeType === 3) {
      const v = node.nodeValue.replace(/\u00a0/g, ' ');
      const ws = node.parentElement ? getComputedStyle(node.parentElement).whiteSpace : '';
      return ws.startsWith('pre') ? v : v.replace(/\s*\n\s*/g, ' ');
    }
    if (node.nodeType !== 1 || skipEl(node)) return '';
    const tag = node.tagName.toLowerCase();
    switch (tag) {
      case 'br': return '\n';
      case 'hr': return '\n\n---\n\n';
      case 'strong': case 'b': return wrap(inline(node), '**');
      case 'em': case 'i': return wrap(inline(node), '*');
      case 'del': case 's': return wrap(inline(node), '~~');
      case 'h1': case 'h2': case 'h3': case 'h4': case 'h5': case 'h6':
        return '\n\n' + '#'.repeat(Math.min(+tag[1], 3)) + ' ' + inline(node).trim() + '\n\n';
      case 'p': return '\n\n' + inline(node).trim() + '\n\n';
      case 'ul': case 'ol': return '\n\n' + listMd(node, 0) + '\n\n';
      case 'li': return '\n- ' + inline(node).trim() + '\n';
      case 'blockquote':
        return '\n\n' + inline(node).trim().split('\n').map((l) => '> ' + l).join('\n') + '\n\n';
      case 'a': {
        const t = inline(node).trim(), href = node.getAttribute('href');
        return t && href && /^https?:/i.test(href) ? `[${t}](${href})` : t;
      }
      case 'table': return '\n\n' + tableMd(node) + '\n\n';
      case 'pre': case 'code-block': {
        const code = node.querySelector('code') || node;
        const lang = (/language-([\w+-]+)/.exec(code.className || '') || [])[1] || '';
        return '\n\n```' + lang + '\n' + code.textContent.replace(/\n$/, '') + '\n```\n\n';
      }
      case 'code':
        if (node.closest('pre, code-block')) return node.textContent;
        return '`' + node.textContent.replace(/`/g, "'") + '`';
      default: return inline(node);
    }
  }

  A.mdOf = (el) => {
    try {
      if (!el) return '';
      return walk(el).replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
    } catch { return ''; }
  };

  A.registerAdapter = (adapter) => {
    const missing = ['id', 'label', 'selector', 'read'].filter((k) => !adapter?.[k]);
    if (missing.length) { console.warn('[AI Sync] adaptador inválido, falta:', missing.join(', ')); return; }
    A.adapters[adapter.id] = { version: 1, stableScans: 1, cleaners: ['a11y', 'icons'], hosts: [], ...adapter };
  };

  A.findAdapter = (hostname) =>
    Object.values(A.adapters).find((a) => a.hosts.some((h) => hostname === h || hostname.endsWith('.' + h))) || null;

  // Lee un elemento con el adaptador y aplica sus `cleaners`. Nunca lanza.
  // dedupeLead solo tiene sentido en respuestas de la IA.
  A.readMessage = (adapter, el) => {
    let msg;
    try { msg = adapter.read(el); } catch (e) { A.runtime.readErrors++; A.runtime.lastError = 'read(): ' + (e?.message || e); return null; }
    if (!msg) return null;
    const clean = (input) => {
      let t = input || '';
      for (const name of adapter.cleaners) {
        if (name === 'dedupeLead' && msg.role !== 'assistant') continue;
        const fn = A.cleaners[name];
        if (fn) t = fn(t);
      }
      return t.trim();
    };
    // `text` (plano) alimenta huella y estabilidad; `md` es lo que se guarda.
    return { ...msg, text: clean(msg.text), md: msg.md ? clean(msg.md) : '' };
  };

  A.conversationKey = (adapter) =>
    adapter.conversationKey ? adapter.conversationKey(location) : location.origin + location.pathname;
})();
