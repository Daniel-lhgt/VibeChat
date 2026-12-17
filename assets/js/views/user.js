/* VibeChat — profile, settings, notifications, search/discovery */
(function () {
  'use strict';

  const VC = window.VC;
  const views = (VC.views = VC.views || {});
  const data = () => VC.data;

  /* ---------- Profile (own + other users) ---------- */

  views.profile = function (root) { views.user(root, ['me']); };

  views.user = function (root, params) {
    const userId = params[0] || 'me';
    const isMe = userId === 'me' || userId === (data().profile.get().id);
    const user = isMe ? data().profile.get() : data().users.byId(userId);

    if (!user) { root.appendChild(views.notFoundCard('This person doesn\u2019t exist.')); return; }

    const activity = data().activity.get();
    const isFollowing = !isMe && data().users.isFollowing(userId);
    let tab = 'posts';

    const posts = data().posts.all().filter((p) =>
      isMe ? p.authorId === 'me' : p.authorId === userId);

    const followers = isMe ? 128 + (data().users.all().length) : Math.max(3, (user.name.length * 7) % 90);
    const followingCount = isMe
      ? ((data().users.follows().me || {}).following || []).length
      : Math.max(1, (user.name.length * 3) % 40);

    const badges = data().activity.BADGES.filter((b) => activity.badges.includes(b.id));

    const wrap = VC.el(
      '<div>' +
        '<div class="card profile-hero-card">' +
          '<div class="profile-cover" style="' + (isMe && user.cover ? 'background-image:url(\'' + user.cover.replace(/'/g, '%27') + '\')' : '') + '">' +
            (isMe ? '<button class="cover-change" data-cover>' + VC.icon('image') + 'Change cover</button><input type="file" accept="image/*" hidden data-cover-input>' : '') +
          '</div>' +
          '<div class="profile-hero">' +
            '<div class="avatar avatar-xl avatar-circle">' +
              (user.image ? '<img src="' + user.image + '" alt="Avatar">' : VC.esc(VC.initials(user.name))) +
            '</div>' +
            (isMe ? '<button class="btn btn-ghost btn-sm" data-photo style="margin-top:-4px;">' + VC.icon('camera') + 'Change photo</button><input type="file" accept="image/*" hidden data-photo-input>' : '') +
            '<h1 class="profile-name">' + VC.esc(user.name) + '</h1>' +
            '<p class="profile-handle">' + (user.email ? '@' + VC.esc(String(user.email).split('@')[0]) : '@' + VC.esc(user.name.toLowerCase().replace(/\s+/g, ''))) + '</p>' +
            '<p class="profile-bio">' + VC.esc(user.bio || (isMe ? 'Add a bio in settings so people know your vibe.' : 'This user hasn\u2019t written a bio.')) + '</p>' +
            '<div class="profile-pills">' +
              '<span class="badge-pill">' + VC.icon('flame') + activity.streak + '-day streak</span>' +
              '<span class="badge-pill">' + VC.icon('zap') + activity.score + ' vibe score</span>' +
              (badges.length ? badges.slice(0, 3).map((b) => '<span class="badge-pill">' + VC.icon(b.icon) + b.label + '</span>').join('') : '') +
            '</div>' +
            '<div class="stats-row">' +
              '<div class="stat-box"><div class="stat-num">' + posts.length + '</div><div class="stat-label">Posts</div></div>' +
              '<div class="stat-box"><div class="stat-num" data-followers>' + followers + '</div><div class="stat-label">Followers</div></div>' +
              '<div class="stat-box"><div class="stat-num">' + followingCount + '</div><div class="stat-label">Following</div></div>' +
            '</div>' +
            '<div class="profile-actions" data-actions></div>' +
          '</div>' +
        '</div>' +
        '<div class="profile-tabs">' +
          '<button class="profile-tab active" data-ptab="posts">Posts</button>' +
          (isMe ? '<button class="profile-tab" data-ptab="saved">Saved</button>' : '') +
          '<button class="profile-tab" data-ptab="about">About</button>' +
        '</div>' +
        '<div data-tab-content></div>' +
      '</div>'
    );
    root.appendChild(wrap);

    /* Actions */
    const actions = wrap.querySelector('[data-actions]');
    if (isMe) {
      actions.innerHTML =
        '<button class="btn btn-primary" data-edit>' + VC.icon('edit-2') + 'Edit profile</button>' +
        '<a class="btn btn-secondary" href="#/settings">' + VC.icon('settings') + 'Settings</a>';
      actions.querySelector('[data-edit]').addEventListener('click', openEditModal);

      actions.querySelector('[data-photo]').addEventListener('click', () => wrap.querySelector('[data-photo-input]').click());
      wrap.querySelector('[data-photo-input]').addEventListener('change', async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const img = await VC.readFile(file);
        data().profile.save({ image: img });
        VC.shell.refreshBadges();
        VC.toast('Profile photo updated', 'success');
        VC.router.render();
      });

      wrap.querySelector('[data-cover]').addEventListener('click', () => wrap.querySelector('[data-cover-input]').click());
      wrap.querySelector('[data-cover-input]').addEventListener('change', async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const img = await VC.readFile(file);
        data().profile.save({ cover: img });
        VC.toast('Cover updated', 'success');
        VC.router.render();
      });
    } else {
      actions.innerHTML =
        '<button class="btn ' + (isFollowing ? 'btn-secondary' : 'btn-primary') + '" data-follow>' +
          VC.icon(isFollowing ? 'user-minus' : 'user-plus') + (isFollowing ? 'Unfollow' : 'Follow') + '</button>' +
        '<button class="btn btn-secondary" data-message>' + VC.icon('message-circle') + 'Message</button>';
      actions.querySelector('[data-follow]').addEventListener('click', () => {
        const now = data().users.toggleFollow(userId);
        VC.toast(now ? 'You followed ' + user.name : 'You unfollowed ' + user.name);
        if (now) {
          data().notifications.add({ type: 'follow', actor: 'You', text: 'started following ' + user.name });
        }
        VC.router.render();
      });
      actions.querySelector('[data-message]').addEventListener('click', () => VC.router.go('#/chat/u:' + userId));
    }

    /* Edit modal (own profile) */
    function openEditModal() {
      const modal = VC.el(
        '<div class="modal open" role="dialog" aria-modal="true">' +
          '<div class="modal-card">' +
            '<div class="modal-head"><h3>Edit profile</h3><button class="icon-btn" data-close aria-label="Close">' + VC.icon('x') + '</button></div>' +
            '<div class="field no-icon"><input data-name placeholder=" " maxlength="40"><label>Display name</label></div>' +
            '<div class="field no-icon"><textarea data-bio placeholder=" " maxlength="140" style="min-height:80px;"></textarea><label>Bio</label></div>' +
            '<button class="btn btn-primary btn-block" data-save>Save changes</button>' +
          '</div>' +
        '</div>'
      );
      const me = data().profile.get();
      modal.querySelector('[data-name]').value = me.name;
      modal.querySelector('[data-bio]').value = me.bio;

      modal.querySelector('[data-save]').addEventListener('click', () => {
        const name = modal.querySelector('[data-name]').value.trim();
        if (!name) { VC.toast('Name can\u2019t be empty', 'error'); return; }
        data().profile.save({ name, bio: modal.querySelector('[data-bio]').value.trim() });
        modal.remove();
        VC.shell.refreshBadges();
        VC.toast('Profile updated', 'success');
        VC.router.render();
      });
      modal.querySelector('[data-close]').addEventListener('click', () => modal.remove());
      modal.addEventListener('click', (e) => { if (e.target === modal) modal.remove(); });
      document.body.appendChild(modal);
    }

    /* Tabs */
    const content = wrap.querySelector('[data-tab-content]');

    function miniPostHtml(p) {
      const author = p.authorId === 'me' ? data().profile.get() : data().users.byId(p.authorId) || { name: p.author };
      return '<article class="card mini-post">' +
        '<div class="post-head">' + VC.avatar(author, '', true) +
          '<div class="post-meta"><p class="post-author">' + VC.esc(author.name) + '</p>' +
          '<p class="post-time">' + VC.timeAgo(p.time) + '</p></div>' +
          '<a class="btn btn-ghost btn-sm" href="#/post/' + VC.esc(p.id) + '">Open</a>' +
        '</div>' +
        (p.text ? '<p class="post-text">' + VC.linkifyTags(p.text) + '</p>' : '') +
        (p.video ? '<div class="post-media"><video src="' + p.video + '" controls preload="metadata"></video></div>'
          : (p.image ? '<div class="post-media"><img src="' + p.image + '" alt="Post media" loading="lazy"></div>' : '')) +
      '</article>';
    }

    function renderTab() {
      wrap.querySelectorAll('[data-ptab]').forEach((t) =>
        t.classList.toggle('active', t.getAttribute('data-ptab') === tab));

      if (tab === 'posts') {
        content.innerHTML = posts.length
          ? posts.map(miniPostHtml).join('')
          : '<div class="card empty-state"><div class="empty-icon">' + VC.icon('edit-3') + '</div>' +
            '<h4>No posts yet</h4><p>' + (isMe ? 'Share your first vibe from the create page.' : 'This user hasn\u2019t posted anything.') + '</p>' +
            (isMe ? '<button class="btn btn-primary" data-newpost>' + VC.icon('plus') + 'Create a post</button>' : '') + '</div>';
      } else if (tab === 'saved') {
        const saved = data().posts.saved();
        content.innerHTML = saved.length
          ? saved.map(miniPostHtml).join('')
          : '<div class="card empty-state"><div class="empty-icon">' + VC.icon('bookmark') + '</div>' +
            '<h4>Nothing saved yet</h4><p>Bookmark posts from the feed to find them here.</p></div>';
      } else {
        content.innerHTML =
          '<div class="card card-pad">' +
            '<h3 style="margin-bottom:10px;">About</h3>' +
            '<p style="color:var(--text-muted);font-size:0.92rem;">' + VC.esc(user.bio || 'No bio yet.') + '</p>' +
            '<div class="section-title">Badges</div>' +
            '<div class="profile-pills" style="justify-content:flex-start;">' +
              (badges.length
                ? badges.map((b) => '<span class="badge-pill">' + VC.icon(b.icon) + b.label + '</span>').join('')
                : '<span style="color:var(--text-faint);font-size:0.86rem;">Interact with the app to unlock badges.</span>') +
            '</div>' +
            '<div class="section-title">Activity</div>' +
            '<p style="color:var(--text-muted);font-size:0.9rem;">Vibe score: <b>' + activity.score + '</b> · Daily streak: <b>' +
              activity.streak + '</b> · Member since ' + new Date(user.joined || Date.now()).toLocaleDateString(undefined, { month: 'long', year: 'numeric' }) + '</p>' +
          '</div>';
      }
      if (window.feather) feather.replace();
    }

    wrap.querySelector('.profile-tabs').addEventListener('click', (e) => {
      const t = e.target.closest('[data-ptab]');
      if (!t) return;
      tab = t.getAttribute('data-ptab');
      renderTab();
    });

    content.addEventListener('click', (e) => {
      if (e.target.closest('[data-newpost]')) VC.router.go('#/create');
    });

    renderTab();
  };

  /* ---------- Settings ---------- */

  views.settings = function (root) {
    const s = data().settings.get();

    const wrap = VC.el(
      '<div>' +
        '<h1 class="page-title">Settings</h1>' +
        '<p class="page-sub">Personalize your VibeChat experience.</p>' +

        '<div class="settings-section card">' +
          '<div class="settings-row"><div class="sr-main"><h4>Theme</h4><p>Light, dark, or follow your system.</p></div>' +
            '<div class="seg-control" data-theme-seg>' +
              '<button data-theme-opt="light" class="' + (s.theme === 'light' ? 'active' : '') + '">Light</button>' +
              '<button data-theme-opt="dark" class="' + (s.theme === 'dark' ? 'active' : '') + '">Dark</button>' +
              '<button data-theme-opt="auto" class="' + (s.theme === 'auto' ? 'active' : '') + '">Auto</button>' +
            '</div></div>' +
          '<div class="settings-row"><div class="sr-main"><h4>Accent color</h4><p>Used across buttons and highlights.</p></div></div>' +
          '<div class="settings-row"><div class="swatch-row" data-swatches>' +
            Object.keys(VC.theme.ACCENTS).map((name) =>
              '<button class="swatch' + (s.accent === name ? ' active' : '') + '" data-accent="' + name + '" aria-label="' + name + '" style="background:linear-gradient(135deg,' + VC.theme.ACCENTS[name][500] + ',' + VC.theme.ACCENTS[name][700] + ');"></button>').join('') +
          '</div></div>' +
        '</div>' +

        '<div class="settings-section card">' +
          '<div class="settings-row"><div class="sr-main"><h4>Private profile</h4><p>Simulated — stored locally only.</p></div>' +
            '<button class="switch' + (s.privacy.privateProfile ? ' on' : '') + '" data-priv="privateProfile" aria-label="Private profile"></button></div>' +
          '<div class="settings-row"><div class="sr-main"><h4>Read receipts</h4><p>Show ✓✓ when your messages are seen.</p></div>' +
            '<button class="switch' + (s.privacy.readReceipts ? ' on' : '') + '" data-priv="readReceipts" aria-label="Read receipts"></button></div>' +
          '<div class="settings-row"><div class="sr-main"><h4>Typing indicator</h4><p>Show “typing…” in conversations.</p></div>' +
            '<button class="switch' + (s.privacy.showTyping ? ' on' : '') + '" data-priv="showTyping" aria-label="Typing indicator"></button></div>' +
        '</div>' +

        '<div class="settings-section card">' +
          '<div class="settings-row"><div class="sr-main"><h4>Account</h4><p id="settingsEmail">' + VC.esc(data().profile.get().email || 'Not signed in') + '</p></div>' +
            '<a class="btn btn-secondary btn-sm" href="#/profile">' + VC.icon('user') + 'Profile</a></div>' +
          '<div class="settings-row"><div class="sr-main"><h4>Log out</h4><p>Ends your local session.</p></div>' +
            '<button class="btn btn-danger btn-sm" data-logout>' + VC.icon('log-out') + 'Log out</button></div>' +
        '</div>' +

        '<div class="settings-section card">' +
          '<div class="settings-row"><div class="sr-main"><h4>Reset demo data</h4><p>Clears all local VibeChat data and reseeds the demo.</p></div>' +
            '<button class="btn btn-secondary btn-sm" data-reset>' + VC.icon('refresh-ccw') + 'Reset</button></div>' +
        '</div>' +

        '<p style="text-align:center;color:var(--text-faint);font-size:0.78rem;margin-top:8px;">VibeChat UI demo — all data is stored locally in your browser. No backend connected.</p>' +
      '</div>'
    );
    root.appendChild(wrap);

    wrap.querySelector('[data-theme-seg]').addEventListener('click', (e) => {
      const b = e.target.closest('[data-theme-opt]');
      if (!b) return;
      const updated = data().settings.set({ theme: b.getAttribute('data-theme-opt') });
      wrap.querySelectorAll('[data-theme-opt]').forEach((x) =>
        x.classList.toggle('active', x.getAttribute('data-theme-opt') === updated.theme));
    });

    wrap.querySelector('[data-swatches]').addEventListener('click', (e) => {
      const b = e.target.closest('[data-accent]');
      if (!b) return;
      const updated = data().settings.set({ accent: b.getAttribute('data-accent') });
      wrap.querySelectorAll('[data-accent]').forEach((x) =>
        x.classList.toggle('active', x.getAttribute('data-accent') === updated.accent));
    });

    wrap.querySelectorAll('[data-priv]').forEach((sw) => {
      sw.addEventListener('click', () => {
        const key = sw.getAttribute('data-priv');
        const privacy = Object.assign({}, data().settings.get().privacy);
        privacy[key] = !privacy[key];
        data().settings.set({ privacy });
        sw.classList.toggle('on', privacy[key]);
      });
    });

    wrap.querySelector('[data-logout]').addEventListener('click', () => {
      if (!VC.confirm('Log out of VibeChat?')) return;
      data().session.logout();
      VC.toast('Logged out');
      VC.router.go('#/login');
    });

    wrap.querySelector('[data-reset]').addEventListener('click', () => {
      if (!VC.confirm('Reset all demo data? Your local posts, chats and profile will be cleared.')) return;
      data().wipeAll();
      data().seed();
      data().session.logout();
      VC.toast('Demo data reset', 'success');
      VC.router.go('#/login');
    });

    if (window.feather) feather.replace();
  };

  /* ---------- Notifications ---------- */

  views.notifications = function (root) {
    const wrap = VC.el(
      '<div>' +
        '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;">' +
          '<h1 class="page-title" style="margin:0;">Notifications</h1>' +
          '<button class="btn btn-ghost btn-sm" data-mark-read>' + VC.icon('check-check') + 'Mark all read</button>' +
        '</div>' +
        '<div class="card card-pad" data-list style="padding:8px;"></div>' +
      '</div>'
    );
    root.appendChild(wrap);

    const ICONS = { like: 'heart', comment: 'message-circle', follow: 'user-plus', mention: 'at-sign', system: 'bell' };

    function render() {
      const list = data().notifications.all();
      const box = wrap.querySelector('[data-list]');
      box.innerHTML = list.length
        ? list.map((n) =>
            '<div class="notif-row' + (n.read ? '' : ' unread') + '">' +
              '<div class="notif-icon">' + VC.icon(ICONS[n.type] || 'bell') + '</div>' +
              '<div style="flex:1;min-width:0;">' +
                '<p class="notif-text"><strong>' + VC.esc(n.actor) + '</strong> ' + VC.esc(n.text) + '</p>' +
                '<p class="notif-when">' + VC.timeAgo(n.ts) + '</p>' +
              '</div>' +
            '</div>').join('')
        : '<div class="empty-state"><div class="empty-icon">' + VC.icon('bell') + '</div>' +
          '<h4>All caught up</h4><p>Notifications about your posts and followers will appear here.</p></div>';
      if (window.feather) feather.replace();
    }

    wrap.querySelector('[data-mark-read]').addEventListener('click', () => {
      data().notifications.markAllRead();
      render();
      VC.toast('All notifications marked as read');
    });

    render();
  };

  /* ---------- Search & discovery ---------- */

  views.search = function (root) {
    const RECENT_KEY = 'vc_recent_searches';

    const wrap = VC.el(
      '<div class="search-hero">' +
        '<div class="header-search" style="width:100%;max-width:none;">' +
          '<input type="search" data-q placeholder="Search people, posts, communities…" aria-label="Search">' +
          '<button class="icon-btn" tabindex="-1">' + VC.icon('search') + '</button>' +
        '</div>' +
      '</div>' +
      '<div data-results></div>'
    );
    root.appendChild(wrap);

    const input = wrap.querySelector('[data-q]');
    const results = wrap.querySelector('[data-results]');

    function getRecent() { try { return JSON.parse(sessionStorage.getItem(RECENT_KEY) || '[]'); } catch (e) { return []; } }
    function pushRecent(q) {
      const list = getRecent().filter((x) => x !== q);
      list.unshift(q);
      sessionStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, 5)));
    }

    function trendingView() {
      const posts = data().posts.all();
      const tagCounts = {};
      posts.forEach((p) => {
        (String(p.text || '').match(/#[\p{L}\d_]+/gu) || []).forEach((t) => {
          tagCounts[t] = (tagCounts[t] || 0) + 1;
        });
      });
      const tags = Object.entries(tagCounts).sort((a, b) => b[1] - a[1]).slice(0, 6);
      const recent = getRecent();
      results.innerHTML =
        (recent.length
          ? '<p class="result-section-title">Recent</p><div class="card" style="padding:6px;">' +
            recent.map((q) => '<div class="trend-row" data-recent="' + VC.esc(q) + '"><span class="trend-tag">' + VC.icon('clock') + ' ' + VC.esc(q) + '</span></div>').join('') + '</div>'
          : '') +
        '<p class="result-section-title">Trending vibes</p><div class="card" style="padding:6px;">' +
          (tags.length
            ? tags.map(([tag, count]) => '<div class="trend-row" data-tag="' + VC.esc(tag) + '"><span class="trend-tag">' + VC.esc(tag) + '</span><span class="trend-count">' + count + (count === 1 ? ' post' : ' posts') + '</span></div>').join('')
            : '<p class="popover-note">No trends yet — post with #hashtags to start one.</p>') +
        '</div>';
      if (window.feather) feather.replace();
    }

    function searchView(q) {
      const query = q.toLowerCase().trim();
      const users = data().users.all().filter((u) => u.name.toLowerCase().includes(query) || (u.bio || '').toLowerCase().includes(query));
      const posts = data().posts.all().filter((p) => (p.text || '').toLowerCase().includes(query) || (p.author || '').toLowerCase().includes(query));
      const groups = data().groups.all().filter((g) => g.name.toLowerCase().includes(query) || (g.description || '').toLowerCase().includes(query));

      results.innerHTML =
        '<p class="result-section-title">People</p>' +
        (users.length
          ? '<div class="card" style="padding:6px;">' + users.map((u) =>
              '<a class="chat-row" href="#/user/' + u.id + '" style="text-decoration:none;color:inherit;">' + VC.avatar(u, '', true) +
              '<div class="chat-main"><p class="chat-name">' + VC.esc(u.name) + '</p><p class="chat-preview">' + VC.esc(u.bio || '') + '</p></div>' +
              (data().users.isFollowing(u.id) ? '<span class="badge-pill">Following</span>' : '') +
              '</a>').join('') + '</div>'
          : '<p class="popover-note" style="text-align:left;padding:4px;">No people match “' + VC.esc(q) + '”.</p>') +

        '<p class="result-section-title">Posts</p>' +
        (posts.length
          ? posts.slice(0, 5).map((p) =>
              '<a class="card mini-post" href="#/post/' + VC.esc(p.id) + '" style="display:block;color:inherit;text-decoration:none;margin-bottom:10px;">' +
              '<div class="post-head"><div class="avatar avatar-sm avatar-circle">' + VC.esc(VC.initials(p.author)) + '</div>' +
              '<div class="post-meta"><p class="post-author">' + VC.esc(p.author) + '</p><p class="post-time">' + VC.timeAgo(p.time) + '</p></div></div>' +
              '<p class="post-text" style="padding:0;">' + VC.linkifyTags((p.text || '').slice(0, 120)) + '</p></a>').join('')
          : '<p class="popover-note" style="text-align:left;padding:4px;">No posts match “' + VC.esc(q) + '”.</p>') +

        '<p class="result-section-title">Communities</p>' +
        (groups.length
          ? '<div class="card" style="padding:6px;">' + groups.map((g) =>
              '<a class="chat-row" href="#/groupDetail/' + g.id + '" style="text-decoration:none;color:inherit;">' +
              '<div class="avatar" style="background:linear-gradient(135deg,var(--brand-500),var(--accent));color:#fff;">' + VC.esc(VC.initials(g.name)) + '</div>' +
              '<div class="chat-main"><p class="chat-name">' + VC.esc(g.name) + '</p><p class="chat-preview">' + VC.esc(g.category || '') + ' · ' + (g.members || []).length + ' members</p></div>' +
              '</a>').join('') + '</div>'
          : '<p class="popover-note" style="text-align:left;padding:4px;">No communities match “' + VC.esc(q) + '”.</p>');

      if (window.feather) feather.replace();
    }

    let debounce = null;
    input.addEventListener('input', () => {
      clearTimeout(debounce);
      debounce = setTimeout(() => {
        const q = input.value.trim();
        if (!q) { trendingView(); return; }
        pushRecent(q);
        searchView(q);
      }, 200);
    });

    results.addEventListener('click', (e) => {
      const tag = e.target.closest('[data-tag]');
      if (tag) { input.value = tag.getAttribute('data-tag').slice(1); input.dispatchEvent(new Event('input')); return; }
      const recent = e.target.closest('[data-recent]');
      if (recent) { input.value = recent.getAttribute('data-recent'); input.dispatchEvent(new Event('input')); }
    });

    trendingView();
    if (window.feather) feather.replace();
  };
})();
