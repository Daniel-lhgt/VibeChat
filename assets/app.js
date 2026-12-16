/* VibeChat shared frontend runtime (design system behavior).
   Data layer: localStorage only — unchanged contracts with the rest of the app. */
(function () {
  'use strict';

  const ROOT = location.pathname.indexOf('/pages/') !== -1 ? '../' : '';

  const VC = { ROOT };

  /* ---------- Utilities ---------- */

  VC.esc = function (value) {
    return String(value == null ? '' : value).replace(/[&"'<>]/g, (c) => ({
      '&': '&amp;', '"': '&quot;', "'": '&#39;', '<': '&lt;', '>': '&gt;'
    }[c]));
  };

  VC.store = {
    get(key, fallback) {
      try {
        const raw = localStorage.getItem(key);
        return raw == null ? fallback : JSON.parse(raw);
      } catch (e) {
        return fallback;
      }
    },
    set(key, value) { localStorage.setItem(key, JSON.stringify(value)); }
  };

  VC.timeAgo = function (time) {
    if (!time) return 'Just now';
    const diff = Math.floor((Date.now() - time) / 1000);
    if (diff < 60) return 'Just now';
    if (diff < 3600) return Math.floor(diff / 60) + 'm ago';
    if (diff < 86400) return Math.floor(diff / 3600) + 'h ago';
    return Math.floor(diff / 86400) + 'd ago';
  };

  VC.initials = function (name) {
    const parts = String(name || '?').trim().split(/\s+/);
    return ((parts[0] || '?')[0] + (parts[1] ? parts[1][0] : '')).toUpperCase();
  };

  VC.currentUser = function () {
    return {
      name: localStorage.getItem('username') || 'You',
      email: localStorage.getItem('email') || '',
      bio: localStorage.getItem('bio') || '',
      img: localStorage.getItem('profileImg') || ''
    };
  };

  /* ---------- Toasts ---------- */

  let toastWrap = null;

  VC.toast = function (message, type) {
    if (!toastWrap) {
      toastWrap = document.createElement('div');
      toastWrap.className = 'toast-wrap';
      document.body.appendChild(toastWrap);
    }
    const el = document.createElement('div');
    el.className = 'toast ' + (type || '');
    const icon = type === 'error' ? 'alert-circle' : type === 'success' ? 'check-circle' : 'info';
    el.innerHTML = '<i data-feather="' + icon + '"></i><span></span>';
    el.querySelector('span').textContent = message;
    toastWrap.appendChild(el);
    if (window.feather) feather.replace();
    setTimeout(() => {
      el.classList.add('leaving');
      setTimeout(() => el.remove(), 300);
    }, 2600);
  };

  /* ---------- Theme ---------- */

  VC.isDark = () => document.documentElement.classList.contains('dark');

  VC.applyTheme = function (dark) {
    document.documentElement.classList.toggle('dark', dark);
    document.body.classList.toggle('dark', dark);
    localStorage.setItem('theme', dark ? 'dark' : 'light');
    document.querySelectorAll('[data-theme-toggle] i, [data-theme-toggle] svg').forEach((el) => el.remove());
    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      const icon = document.createElement('i');
      icon.setAttribute('data-feather', dark ? 'sun' : 'moon');
      btn.appendChild(icon);
    });
    if (window.feather) feather.replace();
  };

  VC.toggleTheme = function () { VC.applyTheme(!VC.isDark()); };

  VC.initTheme = function () {
    const dark = localStorage.getItem('theme') === 'dark';
    document.documentElement.classList.toggle('dark', dark);
    document.body.classList.toggle('dark', dark);
  };

  /* ---------- Dropdowns ---------- */

  VC.bindDropdown = function (trigger, menu) {
    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      document.querySelectorAll('.dropdown.open').forEach((d) => { if (d !== menu) d.classList.remove('open'); });
      menu.classList.toggle('open');
    });
    document.addEventListener('click', (e) => {
      if (!menu.contains(e.target) && !trigger.contains(e.target)) menu.classList.remove('open');
    });
  };

  /* ---------- Seed data (mock store, same keys as before) ---------- */

  VC.ensureSeedUsers = function () {
    if (localStorage.getItem('users')) return;
    VC.store.set('users', [
      { id: 'u1', name: 'Daniel Chima', image: 'https://i.pravatar.cc/150?u=u1', lastMessage: "Let's meet tomorrow!", unread: 2, time: Date.now() - 10000 },
      { id: 'u2', name: 'Jane Doe', image: 'https://i.pravatar.cc/150?u=u2', lastMessage: 'Did you see the post?', unread: 0, time: Date.now() - 500000 },
      { id: 'u3', name: 'John Smith', image: 'https://i.pravatar.cc/150?u=u3', lastMessage: 'Thanks man!', unread: 1, time: Date.now() - 1000000 },
      { id: 'u4', name: 'Miriam Alex', image: 'https://i.pravatar.cc/150?u=u4', lastMessage: 'Sent you the file.', unread: 0, time: Date.now() - 2000000 }
    ]);
  };

  VC.ensureSeedPosts = function () {
    if (localStorage.getItem('postsSeeded')) return;
    localStorage.setItem('postsSeeded', '1');
    if (VC.store.get('posts', []).length) return;
    VC.store.set('posts', [
      {
        id: 'seed-1',
        author: 'Sarah J.',
        profileImg: 'https://i.pravatar.cc/150?u=1',
        text: 'Beautiful evening walk by the lake 🌅 Nothing beats golden hour.',
        image: 'https://picsum.photos/seed/vibe1/800/500',
        likes: 12, liked: false,
        comments: ['Stunning shot!'],
        time: Date.now() - 3600 * 1000 * 2
      },
      {
        id: 'seed-2',
        author: 'Mike Ross',
        profileImg: 'https://i.pravatar.cc/150?u=2',
        text: 'Shipped my first project this week. Small wins count too 🎉',
        image: 'https://picsum.photos/seed/vibe2/800/500',
        likes: 8, liked: false,
        comments: [],
        time: Date.now() - 3600 * 1000 * 5
      }
    ]);
  };

  /* ---------- App shell (header + bottom nav) ---------- */

  const NAV_ITEMS = [
    { id: 'home', icon: 'home', href: 'dashboard.html', label: 'Home' },
    { id: 'chats', icon: 'message-circle', href: 'chats.html', label: 'Chats' },
    { id: 'add', icon: 'plus', href: 'add.html', label: 'Create' },
    { id: 'groups', icon: 'users', href: 'group.html', label: 'Groups' },
    { id: 'profile', icon: 'user', href: 'profile.html', label: 'Profile' }
  ];

  VC.mountShell = function (options) {
    const opts = Object.assign({
      title: 'VibeChat',
      active: '',
      search: false,
      searchPlaceholder: 'Search…',
      notifications: 'No new notifications',
      extraMenu: []
    }, options);

    const headerRoot = document.getElementById('headerRoot');
    const navRoot = document.getElementById('navRoot');
    if (!headerRoot) return;

    const menuLinks = [
      ['About', 'pages/about.html'],
      ['Contact', 'pages/contact.html'],
      ['Privacy Policy', 'pages/privacy.html'],
      ['Terms of Use', 'pages/terms.html'],
      ['FAQ', 'pages/FAQ.html']
    ];

    headerRoot.innerHTML =
      '<header class="app-header">' +
        '<div class="header-anchor">' +
          '<button class="icon-btn" id="menuBtn" aria-label="Menu"><i data-feather="menu"></i></button>' +
          '<div class="dropdown align-left" id="menuDropdown">' +
            menuLinks.map(([label, href]) => '<a href="' + ROOT + href + '"><i data-feather="chevron-right"></i>' + label + '</a>').join('') +
            opts.extraMenu.map((item) =>
              '<div class="dropdown-divider"></div>' +
              '<button class="dropdown-item"' + (item.id ? ' id="' + item.id + '"' : '') +
                (item.danger ? ' style="color:var(--danger);"' : '') + '><i data-feather="' + (item.icon || 'log-out') + '"></i>' + VC.esc(item.label) + '</button>'
            ).join('') +
          '</div>' +
        '</div>' +
        (opts.active === 'home'
          ? '<div class="brand"><span class="brand-mark"><i data-feather="message-circle"></i></span><span class="header-title">' + VC.esc(opts.title) + '</span></div>'
          : '<span class="header-title">' + VC.esc(opts.title) + '</span>') +
        '<div class="header-actions">' +
          (opts.search
            ? '<div class="header-search" id="headerSearch">' +
                '<input type="search" id="globalSearch" placeholder="' + VC.esc(opts.searchPlaceholder) + '" aria-label="Search">' +
                '<button class="icon-btn" id="searchBtn" aria-label="Search"><i data-feather="search"></i></button>' +
              '</div>'
            : '') +
          '<button class="icon-btn" data-theme-toggle aria-label="Toggle theme"><i data-feather="moon"></i></button>' +
          '<div class="header-anchor">' +
            '<button class="icon-btn" id="notifBtn" aria-label="Notifications"><i data-feather="bell"></i></button>' +
            '<div class="dropdown align-right" id="notifDropdown"><p class="dropdown-note">' + VC.esc(opts.notifications) + '</p></div>' +
          '</div>' +
          '<button class="avatar-btn" id="headerAvatar" aria-label="Your profile"></button>' +
        '</div>' +
      '</header>';

    if (navRoot) {
      navRoot.innerHTML =
        '<nav class="bottom-nav"><div class="bottom-nav-inner">' +
          NAV_ITEMS.map((item) => {
            if (item.id === 'add') {
              return '<button class="nav-fab" data-nav="add" aria-label="Create"><i data-feather="plus"></i></button>';
            }
            const active = item.id === opts.active;
            const icon = item.id === 'profile' ? 'user' : item.icon;
            return '<button class="nav-tab' + (active ? ' active' : '') + '" data-nav="' + item.id + '" data-href="' + ROOT + item.href + '" aria-label="' + item.label + '"><i data-feather="' + icon + '"></i></button>';
          }).join('') +
        '</div></nav>';
    }

    const img = VC.currentUser().img;
    const avatarBtn = document.getElementById('headerAvatar');
    if (img) avatarBtn.style.backgroundImage = 'url("' + img.replace(/"/g, '%22') + '")';

    VC.bindDropdown(document.getElementById('menuBtn'), document.getElementById('menuDropdown'));
    VC.bindDropdown(document.getElementById('notifBtn'), document.getElementById('notifDropdown'));

    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      btn.addEventListener('click', VC.toggleTheme);
    });

    document.querySelectorAll('[data-nav]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-href') || (btn.getAttribute('data-nav') === 'add' ? ROOT + 'add.html' : '');
        if (target) location.href = target;
      });
    });

    avatarBtn.addEventListener('click', () => { location.href = ROOT + 'profile.html'; });

    const searchWrap = document.getElementById('headerSearch');
    if (searchWrap && window.matchMedia('(max-width: 560px)').matches) {
      document.getElementById('searchBtn').addEventListener('click', () => {
        searchWrap.classList.add('open');
        const input = document.getElementById('globalSearch');
        if (input) input.focus();
      });
      document.addEventListener('click', (e) => {
        if (!searchWrap.contains(e.target)) searchWrap.classList.remove('open');
      });
    }

    if (window.feather) feather.replace();
  };

  /* ---------- Clipboard helper ---------- */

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

  /* ---------- Init ---------- */

  function boot() {
    VC.initTheme();
    if (window.feather) feather.replace();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  window.VC = VC;
})();
