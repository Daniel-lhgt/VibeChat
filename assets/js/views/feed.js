/* VibeChat — home feed: For You / Following / Trending, stories, composer,
   post cards with likes, comments + replies, bookmarks, post menus. */
(function () {
  'use strict';

  const VC = window.VC;
  const views = (VC.views = VC.views || {});
  const data = () => VC.data;

  const DRAFT_KEY = 'vc_draft:composer';
  let activeTab = 'foryou';

  /* ---------- Helpers ---------- */

  function postById(id) { return data().posts.byId(id); }

  function authorOf(post) {
    return post.authorId === 'me'
      ? Object.assign(data().profile.get(), { id: 'me' })
      : data().users.byId(post.authorId) || { id: post.authorId, name: post.author || 'User', image: post.profileImg || '' };
  }

  function commentCount(post) {
    return (post.comments || []).reduce((sum, c) => sum + 1 + (c.replies || []).length, 0);
  }

  /* ---------- Stories ---------- */

  function renderStories(container) {
    const wrap = VC.el('<section class="stories" aria-label="Stories"></section>');
    const stories = data().stories.active();
    const seenGroups = {};
    const tiles = [];

    tiles.push('<button class="story-tile" id="addStoryBtn">' +
      '<span class="story-add-ring">' + VC.icon('plus') + '</span><span>Your story</span></button>');

    const mine = stories.filter((s) => s.userId === 'me');
    if (mine.length) {
      tiles.push('<button class="story-tile" data-story-user="me">' +
        '<span class="story-ring' + (mine.every((s) => s.viewed) ? ' seen' : '') + '">' +
        VC.avatar(Object.assign(data().profile.get(), { image: data().profile.get().image }), '', true) +
        '</span><span>Your story</span></button>');
    }

    stories.filter((s) => s.userId !== 'me').forEach((s) => {
      if (seenGroups[s.userId]) return;
      seenGroups[s.userId] = true;
      const user = data().users.byId(s.userId) || { name: s.name, image: '' };
      tiles.push('<button class="story-tile" data-story-user="' + VC.esc(s.userId) + '">' +
        '<span class="story-ring' + (s.viewed ? ' seen' : '') + '">' + VC.avatar(user, '', true) + '</span>' +
        '<span>' + VC.esc(user.name.split(' ')[0]) + '</span></button>');
    });

    wrap.innerHTML = tiles.join('');
    wrap.querySelector('#addStoryBtn').addEventListener('click', openStoryComposer);
    wrap.querySelectorAll('[data-story-user]').forEach((tile) => {
      tile.addEventListener('click', () => openStoryViewer(tile.getAttribute('data-story-user')));
    });
    container.appendChild(wrap);
  }

  function openStoryComposer() {
    const modal = VC.el(
      '<div class="modal open" role="dialog" aria-modal="true">' +
        '<div class="modal-card">' +
          '<div class="modal-head"><h3>New story</h3><button class="icon-btn" data-close aria-label="Close">' + VC.icon('x') + '</button></div>' +
          '<div class="upload-zone" data-story-upload>' + VC.icon('image') + '<p>Add a photo or video</p>' +
            '<img class="preview" alt="" style="display:none;"><video class="preview" controls style="display:none;"></video>' +
            '<input type="file" accept="image/*,video/*" hidden></div>' +
          '<div class="field no-icon"><input data-story-caption placeholder=" " maxlength="120"><label>Caption (optional)</label></div>' +
          '<button class="btn btn-primary btn-block" data-story-share disabled>Share story</button>' +
          '<p class="form-hint" style="text-align:center;margin:12px 0 0;">Stories expire after 24 hours.</p>' +
        '</div>' +
      '</div>'
    );

    const fileInput = modal.querySelector('input');
    const shareBtn = modal.querySelector('[data-story-share]');
    let mediaData = null;
    let mediaType = '';

    modal.querySelector('[data-story-upload]').addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', async () => {
      const file = fileInput.files[0];
      if (!file) return;
      mediaData = await VC.readFile(file);
      mediaType = file.type.startsWith('video') ? 'video' : 'image';
      const img = modal.querySelector('img.preview');
      const vid = modal.querySelector('video.preview');
      if (mediaType === 'video') { vid.src = mediaData; vid.style.display = 'block'; img.style.display = 'none'; }
      else { img.src = mediaData; img.style.display = 'block'; vid.style.display = 'none'; }
      shareBtn.disabled = false;
    });

    shareBtn.addEventListener('click', () => {
      data().stories.add({
        id: VC.uid(), userId: 'me', name: data().profile.get().name,
        image: mediaType === 'image' ? mediaData : '',
        video: mediaType === 'video' ? mediaData : '',
        caption: modal.querySelector('[data-story-caption]').value.trim(),
        createdAt: Date.now(), viewed: true
      });
      modal.remove();
      VC.toast('Story shared — it expires in 24h', 'success');
      VC.router.render();
    });

    modal.querySelector('[data-close]').addEventListener('click', () => modal.remove());
    modal.addEventListener('click', (e) => { if (e.target === modal) modal.remove(); });
    document.body.appendChild(modal);
  }

  function openStoryViewer(userFilter) {
    let stories = data().stories.active();
    if (userFilter && userFilter !== 'me') stories = stories.filter((s) => s.userId === userFilter);
    if (userFilter === 'me') stories = stories.filter((s) => s.userId === 'me');
    if (!stories.length) { VC.toast('No active stories', 'info'); return; }

    let idx = 0;
    let timer = null;

    const viewer = VC.el(
      '<div class="story-viewer" role="dialog" aria-modal="true" aria-label="Story viewer">' +
        '<div class="story-progress-row"></div>' +
        '<div class="story-topbar">' +
          '<span class="avatar avatar-sm avatar-circle"></span>' +
          '<div><div class="story-user"></div><div class="story-when"></div></div>' +
          '<button class="icon-btn" data-story-close aria-label="Close stories">' + VC.icon('x') + '</button>' +
        '</div>' +
        '<div class="story-stage">' +
          '<button class="story-nav prev" aria-label="Previous"></button>' +
          '<button class="story-nav next" aria-label="Next"></button>' +
        '</div>' +
        '<div class="story-caption"></div>' +
      '</div>'
    );

    function paint() {
      const s = stories[idx];
      data().stories.markViewed(s.id);

      viewer.querySelector('.story-progress-row').innerHTML = stories.map((_, i) =>
        '<div class="story-progress' + (i < idx ? ' done' : i === idx ? ' active' : '') + '"><div class="fill"></div></div>'
      ).join('');

      const user = s.userId === 'me' ? data().profile.get() : data().users.byId(s.userId) || { name: s.name };
      viewer.querySelector('.avatar').outerHTML = VC.avatar(user, 'avatar-sm', true);
      viewer.querySelector('.story-user').textContent = user.name;
      viewer.querySelector('.story-when').textContent = VC.timeAgo(s.createdAt);

      const stage = viewer.querySelector('.story-stage');
      stage.querySelectorAll('img,video').forEach((n) => n.remove());
      const navPrev = stage.querySelector('.story-nav.prev');
      const navNext = stage.querySelector('.story-nav.next');
      if (s.video) {
        const v = document.createElement('video');
        v.src = s.video; v.autoplay = true; v.playsInline = true; v.controls = false;
        stage.insertBefore(v, navNext);
      } else {
        const i = document.createElement('img');
        i.src = s.image; i.alt = 'Story';
        stage.insertBefore(i, navNext);
      }
      viewer.querySelector('.story-caption').textContent = s.caption || '';

      clearTimeout(timer);
      timer = setTimeout(next, 6000);
    }

    function next() {
      if (idx < stories.length - 1) { idx += 1; paint(); }
      else close();
    }
    function prev() { if (idx > 0) { idx -= 1; paint(); } }
    function close() {
      clearTimeout(timer);
      viewer.remove();
      VC.router.render();
    }

    viewer.querySelector('[data-story-close]').addEventListener('click', close);
    viewer.querySelector('.story-nav.next').addEventListener('click', next);
    viewer.querySelector('.story-nav.prev').addEventListener('click', prev);
    document.addEventListener('keydown', function onKey(e) {
      if (!document.body.contains(viewer)) { document.removeEventListener('keydown', onKey); return; }
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') next();
      if (e.key === 'ArrowLeft') prev();
    });

    document.body.appendChild(viewer);
    paint();
  }

  /* ---------- Composer ---------- */

  function renderComposer(container) {
    const me = data().profile.get();
    const card = VC.el(
      '<section class="card composer">' +
        VC.avatar(me, 'composer-avatar', true) +
        '<button class="composer-input" data-open-composer>Share something with your friends…</button>' +
        '<button class="icon-btn" data-composer-photo aria-label="Add media">' + VC.icon('image') + '</button>' +
      '</section>'
    );

    const draft = sessionStorage.getItem(DRAFT_KEY) || '';

    function openFull(prefill) {
      const modal = VC.el(
        '<div class="modal open" role="dialog" aria-modal="true">' +
          '<div class="modal-card">' +
            '<div class="modal-head"><h3>Create post</h3><button class="icon-btn" data-close aria-label="Close">' + VC.icon('x') + '</button></div>' +
            '<div class="field no-icon"><textarea data-post-text placeholder="What\u2019s the vibe?" maxlength="500"></textarea></div>' +
            '<div class="upload-zone" data-post-upload>' + VC.icon('image') + '<p>Add a photo or video</p>' +
              '<img class="preview" alt="" style="display:none;"><video class="preview" controls style="display:none;"></video>' +
              '<input type="file" accept="image/*,video/*" hidden></div>' +
            '<button class="btn btn-primary btn-block" data-post-share disabled>Share post</button>' +
          '</div>' +
        '</div>'
      );

      const textEl = modal.querySelector('[data-post-text]');
      const fileInput = modal.querySelector('input');
      const shareBtn = modal.querySelector('[data-post-share]');
      textEl.value = prefill || draft;
      shareBtn.disabled = !(textEl.value.trim() || modal.dataset.hasMedia);

      textEl.addEventListener('input', () => {
        sessionStorage.setItem(DRAFT_KEY, textEl.value);
        shareBtn.disabled = !(textEl.value.trim() || modal.dataset.hasMedia);
      });

      modal.querySelector('[data-post-upload]').addEventListener('click', () => fileInput.click());
      fileInput.addEventListener('change', async () => {
        const file = fileInput.files[0];
        if (!file) return;
        const url = await VC.readFile(file);
        modal.dataset.media = url;
        modal.dataset.mediaType = file.type.startsWith('video') ? 'video' : 'image';
        modal.dataset.hasMedia = '1';
        const img = modal.querySelector('img.preview');
        const vid = modal.querySelector('video.preview');
        if (modal.dataset.mediaType === 'video') { vid.src = url; vid.style.display = 'block'; img.style.display = 'none'; }
        else { img.src = url; img.style.display = 'block'; vid.style.display = 'none'; }
        shareBtn.disabled = false;
      });

      shareBtn.addEventListener('click', () => {
        const text = textEl.value.trim();
        if (!text && !modal.dataset.hasMedia) return;
        const me2 = data().profile.get();
        data().posts.add({
          id: VC.uid(), authorId: 'me', author: me2.name, profileImg: me2.image,
          text, image: modal.dataset.mediaType === 'image' ? modal.dataset.media : '',
          video: modal.dataset.mediaType === 'video' ? modal.dataset.media : '',
          mediaType: modal.dataset.mediaType || '',
          likes: 0, likedByMe: false, savedByMe: false, comments: [], time: Date.now()
        });
        data().activity.track(8, 'post');
        sessionStorage.removeItem(DRAFT_KEY);
        modal.remove();
        VC.toast('Post shared to your feed', 'success');
        simulateEngagement(text);
        VC.router.render();
      });

      modal.querySelector('[data-close]').addEventListener('click', () => modal.remove());
      modal.addEventListener('click', (e) => { if (e.target === modal) modal.remove(); });
      document.body.appendChild(modal);
      textEl.focus();
    }

    card.querySelector('[data-open-composer]').addEventListener('click', () => openFull());
    card.querySelector('[data-composer-photo]').addEventListener('click', () => openFull());
    container.appendChild(card);
  }

  /* Simulated demo engagement with your new post (local only, for UI demo) */
  function simulateEngagement() {
    const myPost = data().posts.all().find((p) => p.authorId === 'me');
    if (!myPost) return;
    const friends = data().users.all();
    const fan = friends[Math.floor(Math.random() * friends.length)];
    setTimeout(() => {
      if (!data().posts.byId(myPost.id)) return;
      data().posts.update(myPost.id, { likes: (myPost.likes || 0) + 1 });
      data().notifications.add({ type: 'like', actor: fan.name, text: 'liked your vibe', postId: myPost.id });
      VC.toast(fan.name + ' liked your post ❤️', 'success');
    }, 9000);
  }

  /* ---------- Post cards ---------- */

  function postCardHtml(post) {
    const author = authorOf(post);
    const liked = !!post.likedByMe;
    const saved = !!post.savedByMe;
    const mine = post.authorId === 'me';
    const media = post.video
      ? '<div class="post-media"><video src="' + post.video + '" controls preload="metadata"></video></div>'
      : (post.image ? '<div class="post-media"><img src="' + post.image + '" alt="Post media" loading="lazy"></div>' : '');

    return (
      '<article class="card post-card" data-id="' + VC.esc(post.id) + '">' +
        '<div class="post-head">' +
          '<a href="#/user/' + VC.esc(author.id) + '" style="line-height:0;">' + VC.avatar(author, '', true) + '</a>' +
          '<div class="post-meta">' +
            '<a class="post-author" href="#/user/' + VC.esc(author.id) + '">' + VC.esc(author.name) + '</a>' +
            '<p class="post-time">' + VC.timeAgo(post.time) + '</p>' +
          '</div>' +
          '<div class="popover-anchor">' +
            '<button class="icon-btn" style="width:34px;height:34px;border:none;background:none;" data-post-menu aria-label="Post options">' + VC.icon('more-horizontal') + '</button>' +
            '<div class="popover">' +
              '<button class="popover-item" data-act="save">' + VC.icon('bookmark') + (saved ? 'Remove bookmark' : 'Save post') + '</button>' +
              '<button class="popover-item" data-act="copy">' + VC.icon('link') + 'Copy link</button>' +
              (mine
                ? '<div class="popover-divider"></div>' +
                  '<button class="popover-item" data-act="edit">' + VC.icon('edit-2') + 'Edit post</button>' +
                  '<button class="popover-item" data-act="delete" style="color:var(--danger);">' + VC.icon('trash-2') + 'Delete post</button>'
                : '<div class="popover-divider"></div>' +
                  '<button class="popover-item" data-act="profile">' + VC.icon('user') + 'View profile</button>') +
            '</div>' +
          '</div>' +
        '</div>' +
        (post.text ? '<p class="post-text">' + VC.linkifyTags(post.text) + '</p>' : '') +
        media +
        '<div class="post-stats">' +
          '<span>' + (post.likes || 0) + (post.likes === 1 ? ' like' : ' likes') + '</span>' +
          '<span>' + commentCount(post) + (commentCount(post) === 1 ? ' comment' : ' comments') + '</span>' +
        '</div>' +
        '<div class="post-actions">' +
          '<button class="post-action like-btn' + (liked ? ' liked' : '') + '"><span class="like-pop">' + VC.icon('heart') + '</span>Like</button>' +
          '<button class="post-action comment-btn">' + VC.icon('message-circle') + 'Comment</button>' +
          '<button class="post-action share-btn">' + VC.icon('share-2') + 'Share</button>' +
          '<button class="post-action save-btn' + (saved ? ' saved' : '') + '" aria-label="Save">' + VC.icon('bookmark') + '</button>' +
        '</div>' +
      '</article>'
    );
  }

  function openComments(postId) {
    const post = postById(postId);
    if (!post) return;
    const me = data().profile.get();

    function render() {
      const p = postById(postId);
      modal.querySelector('[data-count]').textContent =
        commentCount(p) + (commentCount(p) === 1 ? ' comment' : ' comments');
      const list = modal.querySelector('[data-list]');
      list.innerHTML = (p.comments || []).map((c) =>
        '<div class="comment-row">' +
          '<div class="avatar avatar-circle">' + VC.esc(VC.initials(c.author)) + '</div>' +
          '<div class="comment-body">' +
            '<p class="comment-author">' + VC.esc(c.author) + '</p>' +
            '<p class="comment-text">' + VC.esc(c.text) + '</p>' +
            '<div class="comment-actions"><button data-reply-to="' + c.id + '">Reply</button></div>' +
            ((c.replies || []).length
              ? '<div class="replies">' + c.replies.map((r) =>
                  '<div class="comment-row" style="padding:6px 0;">' +
                    '<div class="avatar avatar-circle">' + VC.esc(VC.initials(r.author)) + '</div>' +
                    '<div class="comment-body"><p class="comment-author">' + VC.esc(r.author) + '</p>' +
                    '<p class="comment-text">' + VC.esc(r.text) + '</p></div>' +
                  '</div>').join('') + '</div>'
              : '') +
          '</div>' +
        '</div>'
      ).join('') || '<div class="empty-state" style="padding:24px;"><p>No comments yet. Start the conversation.</p></div>';
      if (window.feather) feather.replace();
    }

    const modal = VC.el(
      '<div class="modal open" role="dialog" aria-modal="true">' +
        '<div class="modal-card">' +
          '<div class="modal-head"><h3>Comments <span class="post-time" data-count></span></h3>' +
          '<button class="icon-btn" data-close aria-label="Close">' + VC.icon('x') + '</button></div>' +
          '<div data-list></div>' +
          '<div class="comment-composer">' +
            '<input data-comment-input placeholder="Write a comment…" aria-label="Write a comment">' +
            '<button class="btn btn-primary btn-sm" data-comment-send>Send</button>' +
          '</div>' +
        '</div>' +
      '</div>'
    );

    let replyTo = null;
    const input = modal.querySelector('[data-comment-input]');

    modal.querySelector('[data-list]').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-reply-to]');
      if (!btn) return;
      replyTo = btn.getAttribute('data-reply-to');
      input.placeholder = 'Replying…';
      input.focus();
    });

    function submit() {
      const text = input.value.trim();
      if (!text) return;
      if (replyTo) data().posts.addReply(postId, replyTo, text);
      else data().posts.addComment(postId, text);
      input.value = '';
      replyTo = null;
      input.placeholder = 'Write a comment…';
      render();
      VC.router.render();
    }

    modal.querySelector('[data-comment-send]').addEventListener('click', submit);
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') submit(); });
    modal.querySelector('[data-close]').addEventListener('click', () => modal.remove());
    modal.addEventListener('click', (e) => { if (e.target === modal) modal.remove(); });

    document.body.appendChild(modal);
    render();
  }

  function wireFeedEvents(container) {
    container.addEventListener('click', async (e) => {
      const card = e.target.closest('.post-card');
      const menuBtn = e.target.closest('[data-post-menu]');

      if (menuBtn) {
        const pop = menuBtn.nextElementSibling;
        const wasOpen = pop.classList.contains('open');
        VC.closePopovers();
        if (!wasOpen) pop.classList.add('open');
        return;
      }

      if (!card) return;
      const id = card.getAttribute('data-id');

      const likeBtn = e.target.closest('.like-btn');
      if (likeBtn) {
        const liked = data().posts.toggleLike(id);
        likeBtn.classList.toggle('liked', liked);
        const icon = likeBtn.querySelector('.like-pop');
        if (liked) { icon.style.animation = 'none'; void icon.offsetWidth; icon.style.animation = ''; }
        return;
      }

      if (e.target.closest('.comment-btn')) { openComments(id); return; }
      if (e.target.closest('.save-btn')) {
        const saved = data().posts.toggleBookmark(id);
        e.target.closest('.save-btn').classList.toggle('saved', saved);
        VC.toast(saved ? 'Saved to your bookmarks' : 'Removed from bookmarks');
        return;
      }
      if (e.target.closest('.share-btn')) {
        const ok = await VC.copyText(location.origin + location.pathname + '#/post/' + id);
        VC.toast(ok ? 'Post link copied to clipboard' : 'Couldn\u2019t copy the link', ok ? 'success' : 'error');
        return;
      }

      const act = e.target.closest('[data-act]');
      if (act) {
        VC.closePopovers();
        const action = act.getAttribute('data-act');
        if (action === 'save') {
          const saved = data().posts.toggleBookmark(id);
          VC.toast(saved ? 'Saved to your bookmarks' : 'Removed from bookmarks');
          VC.router.render();
        } else if (action === 'copy') {
          const ok = await VC.copyText(location.origin + location.pathname + '#/post/' + id);
          VC.toast(ok ? 'Post link copied' : 'Couldn\u2019t copy the link', ok ? 'success' : 'error');
        } else if (action === 'edit') {
          const p = postById(id);
          const newText = VC.prompt('Edit your post', p.text || '');
          if (newText !== null && newText.trim()) {
            data().posts.update(id, { text: newText.trim() });
            VC.toast('Post updated', 'success');
            VC.router.render();
          }
        } else if (action === 'delete') {
          if (VC.confirm('Delete this post? This can\u2019t be undone.')) {
            data().posts.remove(id);
            VC.toast('Post deleted');
            VC.router.render();
          }
        } else if (action === 'profile') {
          const p = postById(id);
          VC.router.go('#/user/' + (p.authorId === 'me' ? 'me' : p.authorId));
        }
      }
    });
  }

  /* ---------- Feed view ---------- */

  views.home = function (root) {
    activeTab = activeTab || 'foryou';

    const wrap = VC.el('<div></div>');

    renderStories(wrap);
    renderComposer(wrap);

    const tabs = VC.el(
      '<div class="feed-tabs" role="tablist">' +
        '<button class="feed-tab" role="tab" data-tab="foryou">For You</button>' +
        '<button class="feed-tab" role="tab" data-tab="following">Following</button>' +
        '<button class="feed-tab" role="tab" data-tab="trending">Trending</button>' +
      '</div>'
    );
    wrap.appendChild(tabs);

    const list = VC.el('<section id="feedList" aria-label="Feed" aria-live="polite"></section>');
    wrap.appendChild(list);
    root.appendChild(wrap);

    function renderList() {
      tabs.querySelectorAll('.feed-tab').forEach((t) =>
        t.classList.toggle('active', t.getAttribute('data-tab') === activeTab));

      let posts = data().posts.all();

      if (activeTab === 'following') {
        const following = ((data().users.follows().me || {}).following || []);
        posts = posts.filter((p) => p.authorId === 'me' || following.includes(p.authorId));
      } else if (activeTab === 'trending') {
        posts = posts.slice().sort((a, b) =>
          ((b.likes || 0) + commentCount(b) * 2) - ((a.likes || 0) + commentCount(a) * 2));
      }

      if (!posts.length) {
        list.innerHTML =
          '<div class="card empty-state">' +
            '<div class="empty-icon">' + VC.icon(activeTab === 'following' ? 'user-plus' : 'camera') + '</div>' +
            '<h4>' + (activeTab === 'following' ? 'Your following feed is quiet' : 'No posts yet') + '</h4>' +
            '<p>' + (activeTab === 'following'
              ? 'Follow people from search or their profiles to fill this tab.'
              : 'Be the first to share something with your friends.') + '</p>' +
            '<button class="btn btn-primary" data-goto-create>' + VC.icon('plus') + 'Create a post</button>' +
          '</div>';
      } else {
        list.innerHTML = posts.map(postCardHtml).join('');
      }
      if (window.feather) feather.replace();
    }

    tabs.addEventListener('click', (e) => {
      const tab = e.target.closest('[data-tab]');
      if (!tab) return;
      activeTab = tab.getAttribute('data-tab');
      renderList();
    });

    list.addEventListener('click', (e) => {
      if (e.target.closest('[data-goto-create]')) { VC.router.go('#/create'); }
    });

    wireFeedEvents(list);
    renderList();
  };

  /* ---------- Single post view (deep link) ---------- */

  views.post = function (root, params) {
    const post = postById(params[0]);
    if (!post) { root.appendChild(views.notFoundCard('This post doesn\u2019t exist anymore.')); return; }
    const wrap = VC.el('<div><button class="btn btn-ghost btn-sm" data-back>' + VC.icon('arrow-left') + 'Back to feed</button><div style="height:12px"></div></div>');
    wrap.insertAdjacentHTML('beforeend', postCardHtml(post));
    root.appendChild(wrap);
    wrap.querySelector('[data-back]').addEventListener('click', () => VC.router.go('#/home'));
    wireFeedEvents(root);
  };
})();
