/* VibeChat — persistent application shell: header, sidebar, bottom nav, theme.
   Initialized exactly once; route changes only update active states. */
(function () {
  'use strict';

  const VC = window.VC;
  const data = () => VC.data;

  /* ---------- Theme system ---------- */

  const ACCENTS = {
    indigo: { 400: '#818cf8', 500: '#6366f1', 600: '#4f46e5', 100: '#e0e7ff', 700: '#4338ca' },
    violet: { 400: '#a78bfa', 500: '#8b5cf6', 600: '#7c3aed', 100: '#ede9fe', 700: '#6d28d9' },
    blue:   { 400: '#60a5fa', 500: '#3b82f6', 600: '#2563eb', 100: '#dbeafe', 700: '#1d4ed8' },
    emerald:{ 400: '#34d399', 500: '#10b981', 600: '#059669', 100: '#d1fae5', 700: '#047857' },
    rose:   { 400: '#fb7185', 500: '#f43f5e', 600: '#e11d48', 100: '#ffe4e6', 700: '#be123c' },
    amber:  { 400: '#fbbf24', 500: '#f59e0b', 600: '#d97706', 100: '#fef3c7', 700: '#b45309' }
  };

  function applyAccent(name) {
    const a = ACCENTS[name] || ACCENTS.indigo;
    const root = document.documentElement.style;
    root.setProperty('--brand-400', a[400]);
    root.setProperty('--brand-500', a[500]);
    root.setProperty('--brand-600', a[600]);
    root.setProperty('--brand-100', a[100]);
    root.setProperty('--brand-700', a[700]);
  }

  VC.theme = {
    ACCENTS,
    systemDark() { return window.matchMedia('(prefers-color-scheme: dark)').matches; },
    resolve(settings) {
      const s = settings || VC.data.settings.get();
      return s.theme === 'dark' || (s.theme === 'auto' && VC.theme.systemDark());
    },
    apply(settings) {
      const dark = VC.theme.resolve(settings);
      document.documentElement.classList.toggle('dark', dark);
      document.body.classList.toggle('dark', dark);
      const s = settings || VC.data.settings.get();
      applyAccent(s.accent);
      document.querySelectorAll('[data-theme-icon]').forEach((el) => {
        el.setAttribute('data-feather', dark ? 'sun' : 'moon');
      });
      if (window.feather) feather.replace();
    },
    toggle() {
      const s = VC.data.settings.get();
      const dark = VC.theme.resolve(s);
      VC.data.settings.set({ theme: dark ? 'light' : 'dark' });
    }
  };

  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    if (VC.data.settings.get().theme === 'auto') VC.theme.apply();
  });

  /* ---------- Shell (mounted once) ---------- */

  let initialized = false;

  VC.shell = {
    init() {
      if (initialized) return;
      initialized = true;

      const headerRoot = document.getElementById('headerRoot');
      const sidebarRoot = document.getElementById('sidebarRoot');
      const navRoot = document.getElementById('navRoot');

      headerRoot.innerHTML =
        '<header class="app-header">' +
          '<button class="icon-btn" id="menuBtn" aria-label="Menu">' + VC.icon('menu') + '</button>' +
          '<span class="header-title" id="headerTitle">VibeChat</span>' +
          '<div class="header-actions">' +
            '<button class="icon-btn" id="searchBtnTop" aria-label="Search">' + VC.icon('search') + '</button>' +
            '<button class="icon-btn" data-theme-toggle aria-label="Toggle theme"><i data-feather="moon" data-theme-icon></i></button>' +
            '<div class="popover-anchor">' +
              '<button class="icon-btn" id="notifBtn" aria-label="Notifications">' + VC.icon('bell') + '<span class="count-badge hidden" id="notifBadge"></span></button>' +
              '<div class="popover" id="notifPopover">' +
                '<a href="#/notifications"><b>Notifications</b></a>' +
                '<div class="popover-divider"></div>' +
                '<p class="popover-note" id="notifPreview">Nothing new</p>' +
              '</div>' +
            '</div>' +
            '<button class="avatar-btn" id="headerAvatar" aria-label="Your profile"></button>' +
          '</div>' +
        '</header>';

      sidebarRoot.innerHTML =
        '<aside class="sidebar">' +
          '<a class="sidebar-brand" href="#/home"><span class="brand-mark">' + VC.icon('message-circle') + '</span>VibeChat</a>' +
          '<nav class="side-nav" id="sideNav">' +
            '<a class="side-link" href="#/home" data-nav="home">' + VC.icon('home') + 'Home</a>' +
            '<a class="side-link" href="#/chats" data-nav="chats">' + VC.icon('message-circle') + 'Chats</a>' +
            '<a class="side-link" href="#/create" data-nav="create">' + VC.icon('plus-circle') + 'Create</a>' +
            '<a class="side-link" href="#/groups" data-nav="groups">' + VC.icon('users') + 'Communities</a>' +
            '<a class="side-link" href="#/profile" data-nav="profile">' + VC.icon('user') + 'Profile</a>' +
            '<a class="side-link" href="#/notifications" data-nav="notifications">' + VC.icon('bell') + 'Notifications<span class="count-badge hidden" id="sideNotifBadge"></span></a>' +
            '<a class="side-link" href="#/settings" data-nav="settings">' + VC.icon('settings') + 'Settings</a>' +
          '</nav>' +
          '<div class="sidebar-card">' +
            '<h4>Daily streak</h4>' +
            '<div class="streak-num">' + VC.icon('flame') + '<span id="streakNum">1</span> day</div>' +
            '<p>Keep coming back to grow your vibe.</p>' +
          '</div>' +
        '</aside>';

      navRoot.innerHTML =
        '<nav class="bottom-nav"><div class="bottom-nav-inner">' +
          '<button class="nav-tab" data-nav="home" data-href="#/home" aria-label="Home">' + VC.icon('home') + '</button>' +
          '<button class="nav-tab" data-nav="chats" data-href="#/chats" aria-label="Chats">' + VC.icon('message-circle') + '</button>' +
          '<button class="nav-fab" data-nav="create" data-href="#/create" aria-label="Create">' + VC.icon('plus') + '</button>' +
          '<button class="nav-tab" data-nav="groups" data-href="#/groups" aria-label="Communities">' + VC.icon('users') + '</button>' +
          '<button class="nav-tab" data-nav="profile" data-href="#/profile" aria-label="Profile">' + VC.icon('user') + '</button>' +
        '</div></nav>';

      /* One delegated click handler for all nav buttons (never duplicated) */
      document.addEventListener('click', (e) => {
        const nav = e.target.closest('[data-nav]');
        if (nav) {
          e.preventDefault();
          VC.router.go(nav.getAttribute('data-href') || '#' + (nav.getAttribute('data-nav') === 'home' ? '/home' : '/' + nav.getAttribute('data-nav')));
          return;
        }
        const link = e.target.closest('a[href^="#/"]');
        if (link) {
          /* native hash navigation — let it through */
        }
      });

      document.getElementById('menuBtn').addEventListener('click', () => {
        const sidebar = document.querySelector('.sidebar');
        if (sidebar && getComputedStyle(sidebar).display !== 'none') {
          VC.router.go('#/settings');
          return;
        }
        VC.router.go('#/notifications');
      });

      document.getElementById('searchBtnTop').addEventListener('click', () => VC.router.go('#/search'));
      document.getElementById('notifBtn').addEventListener('click', () => VC.router.go('#/notifications'));
      document.getElementById('headerAvatar').addEventListener('click', () => VC.router.go('#/profile'));
      document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
        btn.addEventListener('click', VC.theme.toggle);
      });

      VC.shell.refreshBadges();
    },

    setActive(routeName) {
      const map = { home: 'home', chats: 'chats', create: 'create', groups: 'groups', profile: 'profile', notifications: 'notifications', settings: 'settings', chat: 'chats', group: 'groups', groupDetail: 'groups', search: 'home', user: 'profile', post: 'home' };
      const active = map[routeName] || '';
      document.querySelectorAll('[data-nav]').forEach((el) => {
        el.classList.toggle('active', el.getAttribute('data-nav') === active);
      });
    },

    setTitle(title) {
      document.getElementById('headerTitle').textContent = title || 'VibeChat';
      document.title = 'VibeChat | ' + (title || 'App');
    },

    refreshBadges() {
      if (!initialized) return;
      const unread = VC.data.notifications.unreadCount();
      [['notifBadge', true], ['sideNotifBadge', false]].forEach(([id]) => {
        const el = document.getElementById(id);
        if (!el) return;
        if (unread > 0) { el.textContent = unread; el.classList.remove('hidden'); }
        else el.classList.add('hidden');
      });
      const preview = document.getElementById('notifPreview');
      if (preview) {
        const latest = VC.data.notifications.all()[0];
        preview.textContent = latest ? latest.actor + ' ' + latest.text : 'Nothing new';
      }
      const streak = document.getElementById('streakNum');
      if (streak) streak.textContent = VC.data.activity.get().streak;
      const avatarBtn = document.getElementById('headerAvatar');
      if (avatarBtn) {
        const me = VC.data.profile.get();
        if (me.image) {
          avatarBtn.style.backgroundImage = 'url("' + me.image.replace(/"/g, '%22') + '")';
          avatarBtn.textContent = '';
        } else {
          avatarBtn.style.backgroundImage = '';
          avatarBtn.textContent = VC.initials(me.name);
        }
      }
    }
  };
})();
