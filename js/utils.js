/* =========================================================
   QUALITY VET BOTUCATU — utils.js
   Ícones, formatações, modais, toasts e helpers gerais
   ========================================================= */
(function (global) {
  'use strict';

  /* ---------------- Ícones lineares (SVG inline) ---------------- */
  const ICONS = {
    stethoscope: '<path d="M6 3v5a4 4 0 0 0 8 0V3"/><path d="M4 3h3M13 3h3"/><path d="M10 12v3a5 5 0 0 0 10 0v-1"/><circle cx="20" cy="11" r="2"/>',
    syringe: '<path d="M18 2l4 4"/><path d="M17 7l-9 9-4 1 1-4 9-9 3 3Z"/><path d="M14 6l4 4"/><path d="M9.5 12.5l2 2"/>',
    clipboard: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1"/><path d="M9 12l2 2 4-4"/>',
    nutrition: '<path d="M12 8c-4 0-7 3-7 7 0 4 3 7 7 7s7-3 7-7c0-4-3-7-7-7Z"/><path d="M12 8c0-3 2-5 5-5"/><path d="M12 12v6"/>',
    heart: '<path d="M12 20s-7-4.4-7-9.3A4.2 4.2 0 0 1 12 7a4.2 4.2 0 0 1 7 3.7C19 15.6 12 20 12 20Z"/>',
    bag: '<path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
    cart: '<path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.55L21 8H6"/><circle cx="10" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/>',
    whatsapp: '<path d="M20.5 3.5A11 11 0 0 0 3.2 17.7L2 22l4.4-1.15A11 11 0 1 0 20.5 3.5Z"/><path d="M8.4 7.3c.3-.7.6-.7.9-.7h.7c.2 0 .5 0 .75.6l.9 2.1c.1.3 0 .5-.15.7l-.6.7c-.15.2-.3.4-.15.7a7.6 7.6 0 0 0 3.4 3c.3.15.5.1.7-.05l.8-.9c.2-.2.4-.2.65-.1l2 .95c.3.15.45.3.45.55 0 .75-.4 1.55-1.1 2-.65.45-1.6.6-3 .25-2.6-.65-5.3-3.3-6-6-.35-1.35-.2-2.4.35-3.05Z"/>',
    star: '<path d="M12 3.6l2.6 5.3 5.8.85-4.2 4.1 1 5.75L12 16.9l-5.2 2.7 1-5.75-4.2-4.1 5.8-.85L12 3.6Z"/>',
    google: '<path d="M21.6 12.2c0-.7-.06-1.4-.18-2H12v3.9h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.4Z"/><path d="M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.7-5.6-4.1H3.1v2.6A10 10 0 0 0 12 22Z"/><path d="M6.4 14c-.2-.6-.3-1.3-.3-2s.1-1.4.3-2V7.4H3.1a10 10 0 0 0 0 9.2L6.4 14Z"/><path d="M12 5.9c1.5 0 2.8.5 3.8 1.5l2.8-2.8C16.9 2.9 14.7 2 12 2A10 10 0 0 0 3.1 7.4L6.4 10c.8-2.4 3-4.1 5.6-4.1Z"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    check: '<path d="M5 13l4 4L19 7"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    left: '<path d="M19 12H5M11 18l-6-6 6-6"/>',
    right: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    edit: '<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4Z"/><path d="M14 6l4 4"/>',
    trash: '<path d="M4 7h16"/><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/><path d="M6 7l1 13h10l1-13"/><path d="M10 11v6M14 11v6"/>',
    image: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.5" cy="10" r="1.5"/><path d="M21 16l-5-5-6 6-3-3-4 4"/>',
    upload: '<path d="M12 16V4"/><path d="M7 9l5-5 5 5"/><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>',
    download: '<path d="M12 4v12"/><path d="M7 11l5 5 5-5"/><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>',
    file: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z"/><path d="M14 3v5h5"/><path d="M9 13h6M9 17h6"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="16" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    pin: '<path d="M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11Z"/><circle cx="12" cy="10" r="2.6"/>',
    phone: '<path d="M6 3h3l2 5-2.5 1.5a12 12 0 0 0 6 6L16 13l5 2v3a2 2 0 0 1-2.2 2A17 17 0 0 1 4 5.2 2 2 0 0 1 6 3Z"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 7l8.5 6 8.5-6"/>',
    facebook: '<path d="M14 8h3V4.5h-3c-2.2 0-3.5 1.6-3.5 3.8V10H8v3.5h2.5V21H14v-7.5h2.6L17 10h-3V8.6c0-.4.2-.6.6-.6Z"/>',
    instagram: '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17" cy="7" r="1.2" fill="currentColor" stroke="none"/>',
    lock: '<rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7.5a4 4 0 0 1 8 0V10"/>',
    shield: '<path d="M12 3l7 3v5c0 4.4-3 8.2-7 9.4-4-1.2-7-5-7-9.4V6l7-3Z"/><path d="M9.5 12.2l1.8 1.8 3.4-3.6"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.4 3.3-5.5 6.5-5.5s5.9 2.1 6.5 5.5"/><path d="M16 5.2a3.5 3.5 0 0 1 0 6.6"/><path d="M17.5 14.8c2.1.7 3.6 2.6 4 5.2"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20c1-4 4-6 7.5-6s6.5 2 7.5 6"/>',
    dashboard: '<rect x="3.5" y="3.5" width="7" height="8" rx="1.6"/><rect x="13.5" y="3.5" width="7" height="5" rx="1.6"/><rect x="3.5" y="14.5" width="7" height="6" rx="1.6"/><rect x="13.5" y="11.5" width="7" height="9" rx="1.6"/>',
    settings: '<circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-2.7 1.1V21a2 2 0 1 1-4 0v-.1A1.6 1.6 0 0 0 7.5 19.4l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.6 1.6 0 0 0 3 15H3a2 2 0 1 1 0-4h.1A1.6 1.6 0 0 0 4.6 8.5l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.6 1.6 0 0 0 10 4.6V4a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 2.5 1.5l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0 1.1 2.7H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1Z"/>',
    bell: '<path d="M18 9a6 6 0 1 0-12 0c0 6-2.5 7-2.5 7h17S18 15 18 9Z"/><path d="M10 20a2.2 2.2 0 0 0 4 0"/>',
    logout: '<path d="M9 21H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/>',
    print: '<path d="M7 9V4h10v5"/><rect x="4" y="9" width="16" height="7" rx="2"/><path d="M7 14h10v6H7z"/>',
    paw: '<ellipse cx="7" cy="9" rx="2" ry="2.6"/><ellipse cx="12" cy="7" rx="2" ry="2.6"/><ellipse cx="17" cy="9" rx="2" ry="2.6"/><path d="M12 12c-3 0-5.5 2-5.5 4.4C6.5 18.4 8.5 19 12 19s5.5-.6 5.5-2.6C17.5 14 15 12 12 12Z"/>',
    money: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 10v4M18 10v4"/>',
    box: '<path d="M12 3l8 4v10l-8 4-8-4V7l8-4Z"/><path d="M4 7l8 4 8-4M12 11v10"/>',
    refresh: '<path d="M20 11a8 8 0 1 0-.7 4.5"/><path d="M20 5v6h-6"/>',
    info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8.2v.1"/>',
    eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3"/>'
  };

  function icon(name, cls) {
    const body = ICONS[name] || ICONS.info;
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"' +
      (cls ? ' class="' + cls + '"' : '') + '>' + body + '</svg>';
  }

  function hydrateIcons(root) {
    (root || document).querySelectorAll('[data-icon]').forEach(function (el) {
      if (el.dataset.iconDone) return;
      el.innerHTML = icon(el.dataset.icon);
      el.dataset.iconDone = '1';
    });
  }

  /* ---------------- Helpers gerais ---------------- */
  const $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  const $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  function esc(str) {
    if (str === null || str === undefined) return '';
    return String(str).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function uid(prefix) {
    return (prefix || 'id') + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  function brl(value) {
    const n = Number(value) || 0;
    return n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  }

  function parseBRL(str) {
    if (typeof str === 'number') return str;
    if (!str) return 0;
    const cleaned = String(str).replace(/[^\d,.-]/g, '').replace(/\./g, '').replace(',', '.');
    const n = parseFloat(cleaned);
    return isNaN(n) ? 0 : n;
  }

  function pad(n) { return String(n).padStart(2, '0'); }

  function toISODate(d) {
    const dt = (d instanceof Date) ? d : new Date(d);
    return dt.getFullYear() + '-' + pad(dt.getMonth() + 1) + '-' + pad(dt.getDate());
  }

  function todayISO() { return toISODate(new Date()); }

  function fmtDate(iso, opts) {
    if (!iso) return '—';
    const parts = String(iso).split('-');
    const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    if (isNaN(d)) return iso;
    return d.toLocaleDateString('pt-BR', opts || { day: '2-digit', month: '2-digit', year: 'numeric' });
  }

  function fmtDateLong(iso) {
    return fmtDate(iso, { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' });
  }

  function fmtDateTime(ts) {
    const d = new Date(ts);
    return d.toLocaleDateString('pt-BR') + ' às ' + d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  }

  function fmtTime(ts) {
    return new Date(ts).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  }

  function minutesToHHMM(mins) { return pad(Math.floor(mins / 60)) + ':' + pad(mins % 60); }
  function hhmmToMinutes(hhmm) {
    const p = String(hhmm || '0:0').split(':');
    return (Number(p[0]) || 0) * 60 + (Number(p[1]) || 0);
  }

  function onlyDigits(str) { return String(str || '').replace(/\D/g, ''); }

  function maskPhone(value) {
    const d = onlyDigits(value).slice(0, 11);
    if (d.length <= 10) return d.replace(/(\d{2})(\d{4})(\d{0,4})/, '($1) $2-$3').replace(/[-\s]*$/, '');
    return d.replace(/(\d{2})(\d{5})(\d{0,4})/, '($1) $2-$3').replace(/[-\s]*$/, '');
  }

  function initials(name) {
    const parts = String(name || '?').trim().split(/\s+/);
    return ((parts[0] || '?')[0] + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
  }

  function debounce(fn, wait) {
    let t;
    return function () {
      const args = arguments, ctx = this;
      clearTimeout(t);
      t = setTimeout(function () { fn.apply(ctx, args); }, wait || 250);
    };
  }

  function download(filename, content, mime) {
    const blob = new Blob([content], { type: mime || 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click();
    setTimeout(function () { document.body.removeChild(a); URL.revokeObjectURL(url); }, 400);
  }

  function readFileAsDataURL(file) {
    return new Promise(function (resolve, reject) {
      const fr = new FileReader();
      fr.onload = function () { resolve(fr.result); };
      fr.onerror = function () { reject(new Error('Falha ao ler o arquivo')); };
      fr.readAsDataURL(file);
    });
  }

  /** Comprime imagem para Base64 (limita tamanho para o localStorage) */
  function compressImage(file, maxW, quality) {
    return new Promise(function (resolve, reject) {
      if (!file || !/^image\//.test(file.type)) { reject(new Error('Selecione um arquivo de imagem (JPG, JPEG, PNG ou WEBP).')); return; }
      const fr = new FileReader();
      fr.onload = function () {
        const img = new Image();
        img.onload = function () {
          const max = maxW || 1400;
          let w = img.width, h = img.height;
          if (w > max) { h = Math.round(h * (max / w)); w = max; }
          const canvas = document.createElement('canvas');
          canvas.width = w; canvas.height = h;
          canvas.getContext('2d').drawImage(img, 0, 0, w, h);
          const isPng = file.type === 'image/png';
          const out = canvas.toDataURL(isPng ? 'image/png' : 'image/jpeg', quality || 0.82);
          resolve(out);
        };
        img.onerror = function () { reject(new Error('Não foi possível processar a imagem.')); };
        img.src = fr.result;
      };
      fr.onerror = function () { reject(new Error('Falha ao ler o arquivo.')); };
      fr.readAsDataURL(file);
    });
  }

  function waLink(phone, text) {
    const num = onlyDigits(phone);
    return 'https://wa.me/' + num + (text ? '?text=' + encodeURIComponent(text) : '');
  }

  /* ---------------- Toasts ---------------- */
  function toast(title, msg, type) {
    const box = document.getElementById('toasts');
    if (!box) return;
    const el = document.createElement('div');
    el.className = 'toast' + (type ? ' ' + type : '');
    const ic = type === 'error' ? 'info' : (type === 'warn' ? 'info' : 'check');
    el.innerHTML = icon(ic) + '<div><strong>' + esc(title) + '</strong>' + (msg ? '<small>' + esc(msg) + '</small>' : '') + '</div>';
    box.appendChild(el);
    setTimeout(function () {
      el.style.transition = 'opacity .3s, transform .3s';
      el.style.opacity = '0';
      el.style.transform = 'translateX(30px)';
      setTimeout(function () { el.remove(); }, 320);
    }, type === 'error' ? 5200 : 3400);
  }

  /* ---------------- Modais ---------------- */
  let lastFocused = null;

  function openModal(id) {
    const m = typeof id === 'string' ? document.getElementById(id) : id;
    if (!m) return null;
    lastFocused = document.activeElement;
    m.hidden = false;
    document.body.style.overflow = 'hidden';
    const f = m.querySelector('input:not([type=hidden]), select, textarea, button:not([data-close])');
    if (f) setTimeout(function () { try { f.focus(); } catch (e) {} }, 60);
    return m;
  }

  function closeModal(m) {
    const modal = typeof m === 'string' ? document.getElementById(m) : m;
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    const anyOpen = Array.prototype.some.call(document.querySelectorAll('.modal'), function (x) { return !x.hidden; });
    if (!anyOpen) document.body.style.overflow = '';
    if (lastFocused && lastFocused.focus) { try { lastFocused.focus(); } catch (e) {} }
  }

  function closeAllModals() {
    document.querySelectorAll('.modal').forEach(function (m) { m.hidden = true; });
    document.body.style.overflow = '';
  }

  // Fechar com ESC e clique em [data-close]
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      const open = document.querySelector('.modal:not([hidden])');
      if (open) closeModal(open);
    }
  });
  document.addEventListener('click', function (e) {
    const t = e.target.closest('[data-close]');
    if (t) {
      const m = t.closest('.modal');
      if (m) { e.preventDefault(); closeModal(m); }
    }
  });

  /* ---------------- Confirmação ---------------- */
  function confirmAction(title, text, okLabel) {
    return new Promise(function (resolve) {
      const m = document.getElementById('confirm-modal');
      if (!m) { resolve(window.confirm(text)); return; }
      document.getElementById('confirm-title').textContent = title;
      document.getElementById('confirm-text').textContent = text;
      const ok = document.getElementById('confirm-ok');
      ok.textContent = okLabel || 'Confirmar';
      const fresh = ok.cloneNode(true);
      ok.parentNode.replaceChild(fresh, ok);
      const cancel = m.querySelector('.modal-actions [data-close]') || m.querySelector('[data-close]');
      function done(v) { cleanup(); closeModal(m); resolve(v); }
      function onOk() { done(true); }
      function onCancel() { done(false); }
      function onKey(e) { if (e.key === 'Escape') { e.stopPropagation(); done(false); } }
      function cleanup() {
        fresh.removeEventListener('click', onOk);
        cancel.removeEventListener('click', onCancel);
        document.removeEventListener('keydown', onKey, true);
      }
      fresh.addEventListener('click', onOk);
      cancel.addEventListener('click', onCancel);
      document.addEventListener('keydown', onKey, true);
      openModal(m);
    });
  }

  /* ---------------- Estrelas ---------------- */
  function starsHTML(rating, max) {
    max = max || 5;
    let html = '';
    for (let i = 1; i <= max; i++) {
      html += i <= Math.round(rating)
        ? '<svg viewBox="0 0 24 24"><path d="M12 3.6l2.6 5.3 5.8.85-4.2 4.1 1 5.75L12 16.9l-5.2 2.7 1-5.75-4.2-4.1 5.8-.85L12 3.6Z"/></svg>'
        : '<svg viewBox="0 0 24 24" class="empty"><path d="M12 3.6l2.6 5.3 5.8.85-4.2 4.1 1 5.75L12 16.9l-5.2 2.7 1-5.75-4.2-4.1 5.8-.85L12 3.6Z"/></svg>';
    }
    return html;
  }

  global.QV = Object.assign(global.QV || {}, {
    icon, hydrateIcons, $, $$, esc, uid, brl, parseBRL, pad, toISODate, todayISO,
    fmtDate, fmtDateLong, fmtDateTime, fmtTime, minutesToHHMM, hhmmToMinutes,
    onlyDigits, maskPhone, initials, debounce, download, readFileAsDataURL,
    compressImage, waLink, toast, openModal, closeModal, closeAllModals,
    confirmAction, starsHTML
  });

})(window);
