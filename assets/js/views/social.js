/* VibeChat — create (post/group) + community discovery + group details */
(function () {
  'use strict';

  const VC = window.VC;
  const views = (VC.views = VC.views || {});
  const data = () => VC.data;

  const CATEGORIES = ['Tech', 'Art', 'Music', 'Gaming', 'Sports', 'Travel', 'Food', 'Books'];

  /* ---------- Create ---------- */

  views.create = function (root, params) {
    const tab = params[0] === 'group' ? 'group' : 'post';

    const wrap = VC.el(
      '<div>' +
        '<div class="feed-tabs" role="tablist">' +
          '<button class="feed-tab" data-ctab="post">Post</button>' +
          '<button class="feed-tab" data-ctab="group">Community</button>' +
        '</div>' +
        '<div data-pane-post></div>' +
        '<div data-pane-group></div>' +
      '</div>'
    );
    root.appendChild(wrap);

    const panePost = wrap.querySelector('[data-pane-post]');
    const paneGroup = wrap.querySelector('[data-pane-group]');

    function show(which) {
      wrap.querySelectorAll('[data-ctab]').forEach((t) =>
        t.classList.toggle('active', t.getAttribute('data-ctab') === which));
      panePost.classList.toggle('hidden', which !== 'post');
      paneGroup.classList.toggle('hidden', which !== 'group');
    }
    wrap.addEventListener('click', (e) => {
      const t = e.target.closest('[data-ctab]');
      if (t) show(t.getAttribute('data-ctab'));
    });

    /* ----- Post pane ----- */
    panePost.innerHTML =
      '<section class="card card-pad">' +
        '<h2 class="create-title">' + VC.icon('edit-3') + 'Create post</h2>' +
        '<div class="form-error" role="alert">' + VC.icon('alert-circle') + '<span>Add some text or media to share.</span></div>' +
        '<div class="field no-icon"><textarea data-text placeholder="What\u2019s the vibe?" maxlength="500"></textarea></div>' +
        '<div class="upload-zone" data-upload>' + VC.icon('image') + '<p>Add a photo or video</p>' +
          '<img class="preview" alt="" style="display:none;"><video class="preview" controls style="display:none;"></video>' +
          '<input type="file" accept="image/*,video/*" hidden></div>' +
        '<button class="btn btn-primary btn-block" data-publish>' + VC.icon('send') + 'Share post</button>' +
      '</section>';

    const postText = panePost.querySelector('[data-text]');
    const fileInput = panePost.querySelector('input');
    let media = null, mediaType = '';

    panePost.querySelector('[data-upload]').addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', async () => {
      const file = fileInput.files[0];
      if (!file) return;
      media = await VC.readFile(file);
      mediaType = file.type.startsWith('video') ? 'video' : 'image';
      const img = panePost.querySelector('img.preview');
      const vid = panePost.querySelector('video.preview');
      if (mediaType === 'video') { vid.src = media; vid.style.display = 'block'; img.style.display = 'none'; }
      else { img.src = media; img.style.display = 'block'; vid.style.display = 'none'; }
    });

    panePost.querySelector('[data-publish]').addEventListener('click', () => {
      const text = postText.value.trim();
      if (!text && !media) { panePost.querySelector('.form-error').classList.add('show'); return; }
      panePost.querySelector('.form-error').classList.remove('show');
      const me = data().profile.get();
      data().posts.add({
        id: VC.uid(), authorId: 'me', author: me.name, profileImg: me.image,
        text, image: mediaType === 'image' ? media : '', video: mediaType === 'video' ? media : '',
        mediaType, likes: 0, likedByMe: false, savedByMe: false, comments: [], time: Date.now()
      });
      data().activity.track(8, 'post');
      VC.toast('Post shared to your feed', 'success');
      VC.router.go('#/home');
    });

    postText.addEventListener('input', () => panePost.querySelector('.form-error').classList.remove('show'));

    /* ----- Group pane ----- */
    paneGroup.innerHTML =
      '<section class="card card-pad">' +
        '<h2 class="create-title">' + VC.icon('users') + 'Create community</h2>' +
        '<div class="form-error" role="alert">' + VC.icon('alert-circle') + '<span>Please give your community a name.</span></div>' +
        '<div class="field no-icon"><input data-gname placeholder=" " maxlength="40"><label>Community name</label></div>' +
        '<div class="field"><i data-feather="tag" class="field-icon"></i>' +
          '<select data-gcat required>' +
            '<option value="" disabled selected></option>' +
            CATEGORIES.map((c) => '<option value="' + c + '">' + c + '</option>').join('') +
          '</select><label>Category</label></div>' +
        '<div class="field no-icon"><textarea data-gdesc placeholder=" " maxlength="140" style="min-height:80px;"></textarea><label>Description</label></div>' +
        '<div class="upload-zone" data-gupload>' + VC.icon('camera') + '<p>Cover photo</p>' +
          '<img class="preview" alt="" style="display:none;"><input type="file" accept="image/*" hidden></div>' +
        '<button class="btn btn-secondary btn-block" data-gpublish>' + VC.icon('plus-circle') + 'Create community</button>' +
      '</section>';

    const gImage = paneGroup.querySelector('[data-gupload] input');
    let cover = '';
    paneGroup.querySelector('[data-gupload]').addEventListener('click', () => gImage.click());
    gImage.addEventListener('change', async () => {
      const file = gImage.files[0];
      if (!file) return;
      cover = await VC.readFile(file);
      const img = paneGroup.querySelector('img.preview');
      img.src = cover; img.style.display = 'block';
    });

    paneGroup.querySelector('[data-gpublish]').addEventListener('click', () => {
      const name = paneGroup.querySelector('[data-gname]').value.trim();
      const cat = paneGroup.querySelector('[data-gcat]').value;
      if (!name) { paneGroup.querySelector('.form-error').classList.add('show'); return; }
      paneGroup.querySelector('.form-error').classList.remove('show');

      const g = data().groups.add({
        id: 'g' + VC.uid(), name, category: cat || 'General',
        description: paneGroup.querySelector('[data-gdesc]').value.trim(),
        image: cover, adminId: 'me', members: ['me'], mods: [], messages: [], time: Date.now()
      });
      VC.toast('Community created 🎉', 'success');
      VC.router.go('#/groupDetail/' + g.id);
    });

    show(tab);
    if (window.feather) feather.replace();
  };

  /* ---------- Community discovery ---------- */

  views.groups = function (root, params) {
    let category = params[0] || 'All';

    const wrap = VC.el('<div></div>');
    const banner = VC.el(
      '<button class="group-banner" data-create>' +
        '<div><h3>Create a community</h3><p>A place where people belong</p></div>' +
        VC.icon('plus-circle') +
      '</button>'
    );
    wrap.appendChild(banner);

    const chips = VC.el('<div class="chip-row" role="tablist">' +
      ['All'].concat(CATEGORIES).map((c) => '<button class="chip" data-cat="' + c + '">' + c + '</button>').join('') +
      '</div>');
    wrap.appendChild(chips);

    const grid = VC.el('<div class="group-grid" aria-live="polite"></div>');
    wrap.appendChild(grid);
    root.appendChild(wrap);

    banner.querySelector('[data-create]').addEventListener('click', () => VC.router.go('#/create/group'));

    chips.addEventListener('click', (e) => {
      const chip = e.target.closest('[data-cat]');
      if (!chip) return;
      category = chip.getAttribute('data-cat');
      render();
    });

    function render() {
      chips.querySelectorAll('[data-cat]').forEach((c) =>
        c.classList.toggle('active', c.getAttribute('data-cat') === category));

      const groups = data().groups.all()
        .filter((g) => category === 'All' || (g.category || 'General') === category);

      if (!groups.length) {
        grid.innerHTML =
          '<div class="card empty-state" style="grid-column:1/-1;">' +
            '<div class="empty-icon">' + VC.icon('users') + '</div>' +
            '<h4>No communities here yet</h4><p>Be the first to start one in this category!</p>' +
            '<button class="btn btn-primary" data-empty-create>' + VC.icon('plus') + 'Create community</button>' +
          '</div>';
      } else {
        grid.innerHTML = groups.map((g) => {
          const memberCount = (g.members || []).length;
          const isMember = (g.members || []).includes('me');
          return '<div class="card group-card" data-gid="' + VC.esc(g.id) + '">' +
            '<div class="group-cover" style="' + (g.image ? 'background-image:url(\'' + g.image.replace(/'/g, '%27') + '\')' : '') + '">' +
              '<span class="group-cat-chip">' + VC.esc(g.category || 'General') + '</span></div>' +
            '<div class="group-card-body">' +
              '<h3>' + VC.esc(g.name) + '</h3>' +
              '<p class="group-desc">' + VC.esc(g.description || '') + '</p>' +
              '<div class="group-card-foot">' +
                '<span class="group-members">' + VC.icon('user') + memberCount + (memberCount === 1 ? ' member' : ' members') + '</span>' +
                '<button class="btn btn-sm ' + (isMember ? 'btn-secondary' : 'btn-primary') + '" data-join>' + (isMember ? 'Joined ✓' : 'Join') + '</button>' +
              '</div>' +
            '</div>' +
          '</div>';
        }).join('');
      }
      if (window.feather) feather.replace();
    }

    wrap.addEventListener('click', (e) => {
      if (e.target.closest('[data-empty-create]')) { VC.router.go('#/create/group'); return; }
      const joinBtn = e.target.closest('[data-join]');
      const card = e.target.closest('[data-gid]');
      if (!card) return;
      const gid = card.getAttribute('data-gid');

      if (joinBtn) {
        const joined = data().groups.toggleMembership(gid);
        VC.toast(joined ? 'Welcome to the community! 🎉' : 'You left the community');
        render();
        return;
      }
      if (!joinBtn) VC.router.go('#/groupDetail/' + gid);
    });

    render();
  };

  /* ---------- Group details ---------- */

  views.groupDetail = function (root, params) {
    const g = data().groups.byId(params[0]);
    if (!g) { root.appendChild(views.notFoundCard('This community doesn\u2019t exist.')); return; }

    const isAdmin = g.adminId === 'me';
    const isMember = data().groups.isMember(g.id);
    const me = data().profile.get();

    function memberRow(userId, role) {
      const u = userId === 'me' ? me : data().users.byId(userId) || { name: 'Member', image: '' };
      return '<div class="member-row">' +
        '<a href="#/user/' + VC.esc(userId) + '" style="display:flex;align-items:center;gap:12px;flex:1;min-width:0;color:inherit;text-decoration:none;">' +
          VC.avatar(u, '', true) +
          '<div><p class="member-name">' + VC.esc(u.name) + '</p>' +
          '<p class="member-role">' + (userId === 'me' ? 'You' : VC.esc(u.bio || 'Community member')) + '</p></div>' +
        '</a>' +
        (role ? '<span class="role-pill ' + role + '">' + role + '</span>' : '') +
      '</div>';
    }

    const wrap = VC.el(
      '<div>' +
        '<div class="card group-hero">' +
          '<div class="group-cover" style="' + (g.image ? 'background-image:url(\'' + g.image.replace(/'/g, '%27') + '\')' : '') + '"></div>' +
          '<div class="group-hero-body">' +
            '<h1>' + VC.esc(g.name) + '</h1>' +
            '<p class="page-sub">' + VC.esc(g.category || 'General') + ' · ' + (g.members || []).length + ' members</p>' +
            '<p style="color:var(--text-muted);font-size:0.94rem;">' + VC.esc(g.description || '') + '</p>' +
            '<div class="profile-actions" style="justify-content:flex-start;margin-top:14px;">' +
              '<button class="btn ' + (isMember ? 'btn-secondary' : 'btn-primary') + '" data-toggle-member>' +
                VC.icon(isMember ? 'check' : 'plus') + (isMember ? 'Joined' : 'Join community') + '</button>' +
              (isMember ? '<button class="btn btn-primary" data-open-chat>' + VC.icon('message-circle') + 'Open chat</button>' : '') +
              (isAdmin ? '<button class="btn btn-ghost" data-rename>' + VC.icon('edit-2') + 'Rename</button>' +
                         '<button class="btn btn-ghost" style="color:var(--danger);" data-delete>' + VC.icon('trash-2') + 'Delete</button>' : '') +
            '</div>' +
          '</div>' +
        '</div>' +
        '<p class="section-title" style="margin-top:0;">Admins & moderators</p>' +
        '<div class="card card-pad" data-admin-list>' +
          memberRow(g.adminId, 'admin') +
          (g.mods || []).map((m) => memberRow(m, 'mod')).join('') +
        '</div>' +
        '<p class="section-title">Members</p>' +
        '<div class="card card-pad" data-member-list>' +
          (g.members || []).filter((m) => m !== g.adminId && !(g.mods || []).includes(m)).map((m) => memberRow(m, '')).join('') ||
            '<p class="page-sub" style="margin:0;">No other members yet.</p>' +
        '</div>' +
      '</div>'
    );
    root.appendChild(wrap);

    wrap.querySelector('[data-toggle-member]').addEventListener('click', (e) => {
      const joined = data().groups.toggleMembership(g.id);
      VC.toast(joined ? 'Welcome to ' + g.name + '! 🎉' : 'You left ' + g.name);
      VC.router.render();
    });

    const openChat = wrap.querySelector('[data-open-chat]');
    if (openChat) openChat.addEventListener('click', () => VC.router.go('#/chat/g:' + g.id));

    const renameBtn = wrap.querySelector('[data-rename]');
    if (renameBtn) renameBtn.addEventListener('click', () => {
      const name = VC.prompt('New community name', g.name);
      if (name && name.trim()) {
        data().groups.update(g.id, { name: name.trim() });
        VC.toast('Community renamed', 'success');
        VC.router.render();
      }
    });

    const deleteBtn = wrap.querySelector('[data-delete]');
    if (deleteBtn) deleteBtn.addEventListener('click', () => {
      if (VC.confirm('Delete "' + g.name + '" and all its messages?')) {
        data().groups.remove(g.id);
        VC.toast('Community deleted');
        VC.router.go('#/groups');
      }
    });
  };
})();
