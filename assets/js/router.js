/* VibeChat — client-side router.
   Hash-based routes (#/home, #/chats, …) driven through the location hash,
   which integrates with the History API: pushState-style forward entries,
   native back/forward, deep links and refresh-safe URLs on any static host.
   The persistent shell is never re-mounted; only the view container swaps. */
(function () {
  'use strict';

  const VC = window.VC;

  const routes = new Map();
  const scrollMemory = new Map();
  let currentKey = null;
  let currentName = '';
  let viewContainer = null;
  let navListeners = [];

  function parseHash() {
    const hash = location.hash || '#/home';
    const path = hash.replace(/^#\/?/, '').replace(/\/+$/, '');
    if (!path) return { name: 'home', params: [], key: '/home', raw: '#/home' };
    const parts = path.split('/').filter(Boolean);
    return {
      name: parts[0],
      params: parts.slice(1).map(decodeURIComponent),
      key: '/' + parts.join('/'),
      raw: '#/' + parts.join('/')
    };
  }

  VC.router = {
    register(name, handler) { routes.set(name, handler); },

    onNavigate(fn) { navListeners.push(fn); },

    go(path) {
      if (location.hash === path) {
        VC.router.render();
      } else {
        location.hash = path;
      }
    },

    current() { return { name: currentName, key: currentKey }; },

    render() {
      if (!viewContainer) return;

      const route = parseHash();

      if (!routes.has(route.name)) {
        currentKey = route.key;
        currentName = 'notfound';
        viewContainer.innerHTML = '';
        viewContainer.appendChild(VC.views.notFound());
        VC.shell.setTitle('Not found');
        VC.shell.setActive('');
        window.scrollTo(0, 0);
        if (window.feather) feather.replace();
        return;
      }

      /* save scroll position of the outgoing view */
      if (currentKey) scrollMemory.set(currentKey, window.scrollY);

      currentKey = route.key;
      currentName = route.name;

      try {
        const container = document.createElement('div');
        container.className = 'view-enter';
        viewContainer.innerHTML = '';
        viewContainer.appendChild(container);
        routes.get(route.name)(container, route.params);
      } catch (err) {
        viewContainer.innerHTML = '';
        viewContainer.appendChild(VC.views.errorState(err));
        if (window.console && console.error) console.error('View error:', err);
      }

      /* restore scroll for back/forward, else start at top */
      const remembered = scrollMemory.get(route.key);
      window.scrollTo(0, typeof remembered === 'number' ? remembered : 0);

      VC.shell.setTitle(VC.router.titleFor(route));
      VC.shell.setActive(route.name);

      navListeners.forEach((fn) => { try { fn(route); } catch (e) { /* listener error must not break routing */ } });

      if (window.feather) feather.replace();
    },

    titleFor(route) {
      const titles = {
        home: 'Home', chats: 'Chats', chat: 'Chat', create: 'Create',
        groups: 'Communities', groupDetail: 'Community', profile: 'Profile',
        user: 'Profile', settings: 'Settings', notifications: 'Notifications',
        search: 'Search', login: 'Log in', signup: 'Sign up', reset: 'Reset password'
      };
      return titles[route.name] || 'VibeChat';
    },

    start() {
      viewContainer = document.getElementById('view');
      window.addEventListener('hashchange', VC.router.render);
      VC.router.render();
    }
  };
})();
