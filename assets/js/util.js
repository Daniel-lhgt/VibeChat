/* VibeChat — shared utilities */
(function () {
  'use strict';

  const VC = window.VC || (window.VC = {});

  VC.esc = function (value) {
    return String(value == null ? '' : value).replace(/[&"'<>]/g, (c) => ({
      '&': '&amp;', '"': '&quot;', "'": '&#39;', '<': '&lt;', '>': '&gt;'
    }[c]));
  };

  VC.icon = (name, cls) => '<i data-feather="' + name + '"' + (cls ? ' class="' + cls + '"' : '') + '></i>';

  VC.initials = function (name) {
    const parts = String(name || '?').trim().split(/\s+/);
    return ((parts[0] || '?')[0] + (parts[1] ? parts[1][0] : '')).toUpperCase();
  };

  VC.uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

  VC.timeAgo = function (time) {
    if (!time) return 'Just now';
    const diff = Math.floor((Date.now() - time) / 1000);
    if (diff < 60) return 'Just now';
    if (diff < 3600) return Math.floor(diff / 60) + 'm ago';
    if (diff < 86400) return Math.floor(diff / 3600) + 'h ago';
    if (diff < 604800) return Math.floor(diff / 86400) + 'd ago';
    return new Date(time).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  };

  VC.fmtClock = function (ts) {
    return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  VC.fmtDuration = function (seconds) {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return m + ':' + String(s).padStart(2, '0');
  };

  VC.el = function (html) {
    const t = document.createElement('template');
    t.innerHTML = html.trim();
    return t.content.firstElementChild;
  };

  /* ---------- Toasts ---------- */

  let toastWrap = null;

  VC.toast = function (message, type) {
    if (!toastWrap || !document.body.contains(toastWrap)) {
      toastWrap = document.createElement('div');
      toastWrap.className = 'toast-wrap';
      document.body.appendChild(toastWrap);
    }
    const el = document.createElement('div');
    el.className = 'toast ' + (type || '');
    const icon = type === 'error' ? 'alert-circle' : type === 'success' ? 'check-circle' : 'info';
    el.innerHTML = VC.icon(icon) + '<span></span>';
    el.querySelector('span').textContent = message;
    toastWrap.appendChild(el);
    if (window.feather) feather.replace();
    setTimeout(() => {
      el.classList.add('leaving');
      setTimeout(() => el.remove(), 300);
    }, 2600);
  };

  /* ---------- Clipboard / files / confirm ---------- */

  VC.copyText = async function (text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (e) {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
      ta.remove();
      return ok;
    }
  };

  VC.readFile = function (file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    });
  };

  VC.confirm = (message) => window.confirm(message);
  VC.prompt = (msg, value) => window.prompt(msg, value);

  /* ---------- Avatars ---------- */

  VC.avatar = function (entity, sizeClass, circle) {
    const cls = 'avatar ' + (sizeClass || '') + (circle ? ' avatar-circle' : '');
    if (entity && entity.image) {
      return '<div class="' + cls + '" style="background-image:url(\'' + String(entity.image).replace(/'/g, '%27') + '\')" role="img" aria-label="' + VC.esc(entity.name) + '"></div>';
    }
    return '<div class="' + cls + '" aria-hidden="true">' + VC.esc(VC.initials(entity && entity.name)) + '</div>';
  };

  /* ---------- Popovers (single open at a time) ---------- */

  VC.closePopovers = function () {
    document.querySelectorAll('.popover.open').forEach((p) => p.classList.remove('open'));
    document.querySelectorAll('.msg-row.menu-open').forEach((r) => r.classList.remove('menu-open'));
  };

  VC.bindPopover = function (anchor, menu) {
    anchor.addEventListener('click', (e) => {
      e.stopPropagation();
      const wasOpen = menu.classList.contains('open');
      VC.closePopovers();
      if (!wasOpen) menu.classList.add('open');
    });
  };

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.popover') && !e.target.closest('.popover-anchor') && !e.target.closest('.msg-row')) {
      VC.closePopovers();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') VC.closePopovers();
  });

  /* ---------- Hashtag rendering ---------- */

  VC.linkifyTags = function (text) {
    return VC.esc(text).replace(/(^|\s)(#[\p{L}\d_]+)/gu, '$1<span class="hashtag">$2</span>');
  };
})();
