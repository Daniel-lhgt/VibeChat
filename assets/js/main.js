/* VibeChat — application bootstrap: seeds, theme, shell, routing, auth guard. */
(function () {
  'use strict';

  const VC = window.VC;

  /* Shared fallback states */
  VC.views.notFoundCard = function (message) {
    return VC.el(
      '<div class="card empty-state">' +
        '<div class="empty-icon">' + VC.icon('search') + '</div>' +
        '<h4>Nothing here</h4><p>' + VC.esc(message || 'We couldn\u2019t find that page.') + '</p>' +
        '<a class="btn btn-primary" href="#/home">' + VC.icon('home') + 'Back to home</a>' +
      '</div>'
    );
  };

  VC.views.notFound = function () {
    const wrap = VC.el('<div class="error-wrap"><div><p class="error-code">404</p>' +
      '<h1>This vibe doesn\u2019t exist</h1><p>The page you\u2019re looking for was moved or never existed.</p>' +
      '<a class="btn btn-primary" href="#/home">' + VC.icon('home') + 'Back to your feed</a></div></div>');
    return wrap;
  };

  VC.views.errorState = function (err) {
    return VC.el(
      '<div class="card empty-state">' +
        '<div class="empty-icon">' + VC.icon('alert-triangle') + '</div>' +
        '<h4>Something went wrong</h4>' +
        '<p>The screen failed to load. Your data is safe — try again.</p>' +
        '<button class="btn btn-primary" onclick="location.reload()">' + VC.icon('refresh-ccw') + 'Reload app</button>' +
      '</div>'
    );
  };

  /* Route registration */
  VC.router.register('login', VC.views.login);
  VC.router.register('signup', VC.views.signup);
  VC.router.register('reset', VC.views.reset);
  VC.router.register('home', VC.views.home);
  VC.router.register('post', VC.views.post);
  VC.router.register('chats', VC.views.chats);
  VC.router.register('chat', VC.views.chat);
  VC.router.register('create', VC.views.create);
  VC.router.register('groups', VC.views.groups);
  VC.router.register('groupDetail', VC.views.groupDetail);
  VC.router.register('group', function (root, params) {
    /* #/group/<id> opens the group chat directly */
    VC.views.chat(root, ['g:' + (params[0] || '')]);
  });
  VC.router.register('profile', VC.views.profile);
  VC.router.register('user', VC.views.user);
  VC.router.register('settings', VC.views.settings);
  VC.router.register('notifications', VC.views.notifications);
  VC.router.register('search', VC.views.search);

  const AUTH_ROUTES = ['login', 'signup', 'reset'];

  VC.router.onNavigate((route) => {
    const isAuth = AUTH_ROUTES.includes(route.name);
    document.body.classList.toggle('auth-shell', isAuth);

    if (!isAuth && !VC.data.session.isLoggedIn()) {
      /* auth guard: bounce deep links to login */
      if (!AUTH_ROUTES.includes(VC.router.current().name)) {
        VC.router.go('#/login');
      }
      return;
    }

    if (isAuth && VC.data.session.isLoggedIn()) {
      VC.router.go('#/home');
      return;
    }

    if (!isAuth) {
      localStorage.setItem('vc_last_route', VC.router.current().key || '/home');
      VC.data.activity.dayStreak();
      VC.shell.refreshBadges();
    }
  });

  /* Boot */
  VC.data.seed();
  VC.theme.apply();
  VC.shell.init();
  VC.router.start();

  if (!location.hash) {
    const last = localStorage.getItem('vc_last_route');
    const loggedIn = VC.data.session.isLoggedIn();
    VC.router.go('#/' + (loggedIn ? (last ? last.replace(/^\//, '') : 'home') : 'login'));
  }
})();
