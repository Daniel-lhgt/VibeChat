/* VibeChat — local data-access layer.
   All persistence goes through VC.db (localStorage). Every screen talks to
   VC.data.<collection>; replacing this file with a Firebase adapter later
   requires no UI changes. All data is simulated demo data. */
(function () {
  'use strict';

  const VC = window.VC;

  /* Low-level persistence (localStorage, JSON) */
  VC.db = {
    get(key, fallback) {
      try {
        const raw = localStorage.getItem(key);
        return raw == null ? fallback : JSON.parse(raw);
      } catch (e) {
        return fallback;
      }
    },
    set(key, value) { localStorage.setItem(key, JSON.stringify(value)); },
    remove(key) { localStorage.removeItem(key); }
  };

  const SESSION_USER = 'vc_session';

  /* ---------- Seed data (demo content, created once) ---------- */

  const SEED_USERS = [
    { id: 'u1', name: 'Sarah Johnson', email: 'sarah@vibe.demo', bio: 'Photographer. Chasing golden hour.', image: 'https://i.pravatar.cc/150?u=1' },
    { id: 'u2', name: 'Mike Ross', email: 'mike@vibe.demo', bio: 'Building things that ship.', image: 'https://i.pravatar.cc/150?u=2' },
    { id: 'u3', name: 'Anna Smith', email: 'anna@vibe.demo', bio: 'Designer. Coffee-powered.', image: 'https://i.pravatar.cc/150?u=3' },
    { id: 'u4', name: 'John Doe', email: 'john@vibe.demo', bio: 'Football on weekends.', image: 'https://i.pravatar.cc/150?u=4' },
    { id: 'u5', name: 'Miriam Alex', email: 'miriam@vibe.demo', bio: 'Music is life.', image: 'https://i.pravatar.cc/150?u=5' },
    { id: 'u6', name: 'Daniel Chima', email: 'daniel@vibe.demo', bio: 'Frontend dev & gamer.', image: 'https://i.pravatar.cc/150?u=6' },
    { id: 'u7', name: 'Priya Patel', email: 'priya@vibe.demo', bio: 'Illustrator & cat mom.', image: 'https://i.pravatar.cc/150?u=7' }
  ];

  const SEED_GROUPS = [
    {
      id: 'g1', name: 'Design Vibes', category: 'Art', adminId: 'u3',
      description: 'Share work, get feedback, talk pixels.', image: '',
      members: ['u3', 'u7', 'me', 'u1'],
      mods: ['u7'],
      messages: [
        { id: 'gm1', sender: 'Anna Smith', text: 'New drop of the community wallpaper set — check the channel!', time: Date.now() - 86400000 * 2, reactions: ['🔥'] },
        { id: 'gm2', sender: 'Priya Patel', text: 'The gradient set is gorgeous 😍', time: Date.now() - 86400000, reactions: [] }
      ]
    },
    {
      id: 'g2', name: 'Code & Coffee', category: 'Tech', adminId: 'u2',
      description: 'Frontend, backend and too much caffeine.', image: '',
      members: ['u2', 'u6', 'me'],
      mods: ['u6'],
      messages: [
        { id: 'gm3', sender: 'Mike Ross', text: 'Reminder: ship small, ship often.', time: Date.now() - 86400000 * 3, reactions: ['👍'] }
      ]
    },
    {
      id: 'g3', name: 'Sunset Sounds', category: 'Music', adminId: 'u5',
      description: 'Playlists, gigs and gear talk.', image: '',
      members: ['u5', 'u1', 'me'],
      mods: [],
      messages: []
    },
    {
      id: 'g4', name: 'Weekend Football', category: 'Sports', adminId: 'u4',
      description: 'Five-a-side every Saturday, all levels.', image: '',
      members: ['u4', 'u6'],
      mods: [],
      messages: []
    }
  ];

  const SEED_POSTS = [
    {
      id: 'p1', authorId: 'u1', author: 'Sarah Johnson',
      profileImg: 'https://i.pravatar.cc/150?u=1',
      text: 'Golden hour by the lake tonight. No filter needed 🌅 #photography #goldenhour',
      image: 'https://picsum.photos/seed/vibe1/900/560', mediaType: 'image',
      likes: 24, likedByMe: false, savedByMe: false,
      comments: [
        { id: 'c1', author: 'Anna Smith', text: 'This is stunning!', time: Date.now() - 7200000, replies: [{ id: 'r1', author: 'Sarah Johnson', text: 'Thank you! 🙏', time: Date.now() - 3600000 }] },
        { id: 'c2', author: 'Mike Ross', text: 'Camera settings?', time: Date.now() - 5400000, replies: [] }
      ],
      time: Date.now() - 3600000 * 3
    },
    {
      id: 'p2', authorId: 'u2', author: 'Mike Ross',
      profileImg: 'https://i.pravatar.cc/150?u=2',
      text: 'Shipped my side project today. Small wins count too 🎉 #buildinpublic',
      image: 'https://picsum.photos/seed/vibe2/900/560', mediaType: 'image',
      likes: 15, likedByMe: true, savedByMe: false,
      comments: [{ id: 'c3', author: 'Daniel Chima', text: 'Congrats! What stack?', time: Date.now() - 86400000, replies: [] }],
      time: Date.now() - 3600000 * 7
    },
    {
      id: 'p3', authorId: 'u3', author: 'Anna Smith',
      profileImg: 'https://i.pravatar.cc/150?u=3',
      text: 'Hot take: dark mode UI is just light mode with confidence. #design',
      image: '', mediaType: '',
      likes: 41, likedByMe: false, savedByMe: true,
      comments: [], time: Date.now() - 86400000
    },
    {
      id: 'p4', authorId: 'u7', author: 'Priya Patel',
      profileImg: 'https://i.pravatar.cc/150?u=7',
      text: 'Finished this piece after three weeks 🎨 #art #illustration',
      image: 'https://picsum.photos/seed/vibe4/900/560', mediaType: 'image',
      likes: 58, likedByMe: false, savedByMe: false,
      comments: [{ id: 'c4', author: 'Sarah Johnson', text: 'The colors!! 😍', time: Date.now() - 86400000 * 2, replies: [] }],
      time: Date.now() - 86400000 * 2
    },
    {
      id: 'p5', authorId: 'u5', author: 'Miriam Alex',
      profileImg: 'https://i.pravatar.cc/150?u=5',
      text: 'New playlist for late-night coding sessions. Link in bio 🎧 #music',
      image: '', mediaType: '',
      likes: 9, likedByMe: false, savedByMe: false,
      comments: [], time: Date.now() - 86400000 * 3
    }
  ];

  function ensureSeed() {
    if (!VC.db.get('vc_seeded_v2')) {
      if (!VC.db.get('users')) VC.db.set('users', SEED_USERS);
      if (!VC.db.get('groups')) VC.db.set('groups', SEED_GROUPS);
      if (!VC.db.get('posts')) VC.db.set('posts', SEED_POSTS);
      VC.db.set('stories', [
        { id: 'st1', userId: 'u1', name: 'Sarah Johnson', image: 'https://picsum.photos/seed/story1/720/1280', caption: 'Lake days 🌊', createdAt: Date.now() - 3600000, viewed: false },
        { id: 'st2', userId: 'u2', name: 'Mike Ross', image: 'https://picsum.photos/seed/story2/720/1280', caption: 'Ship day!', createdAt: Date.now() - 7200000, viewed: false },
        { id: 'st3', userId: 'u3', name: 'Anna Smith', image: 'https://picsum.photos/seed/story3/720/1280', caption: 'Studio vibes 🎨', createdAt: Date.now() - 10800000, viewed: false }
      ]);
      VC.db.set('notifications', [
        { id: 'n1', type: 'like', actor: 'Sarah Johnson', text: 'liked your vibe', ts: Date.now() - 3600000 * 5, read: false },
        { id: 'n2', type: 'comment', actor: 'Mike Ross', text: 'commented: "Welcome to VibeChat!"', ts: Date.now() - 86400000, read: false }
      ]);
      VC.db.set('vc_seeded_v2', true);
    }
  }

  /* ---------- Profile / session ---------- */

  const data = { seed: ensureSeed };

  data.session = {
    isLoggedIn() { return !!sessionStorage.getItem(SESSION_USER); },
    login(email) { sessionStorage.setItem(SESSION_USER, email || 'me'); },
    logout() { sessionStorage.removeItem(SESSION_USER); }
  };

  data.profile = {
    get() {
      return {
        id: 'me',
        name: VC.db.get('username', 'You'),
        email: VC.db.get('email', ''),
        bio: VC.db.get('bio', ''),
        image: VC.db.get('profileImg', ''),
        cover: VC.db.get('coverImg', ''),
        joined: VC.db.get('joinedAt', Date.now())
      };
    },
    save(patch) {
      if ('name' in patch) VC.db.set('username', patch.name);
      if ('bio' in patch) VC.db.set('bio', patch.bio);
      if ('image' in patch) VC.db.set('profileImg', patch.image);
      if ('cover' in patch) VC.db.set('coverImg', patch.cover);
      if ('password' in patch && patch.password) VC.db.set('password', patch.password);
    },
    wipe() {
      ['username', 'email', 'password', 'profileImg', 'coverImg', 'bio', 'joinedAt'].forEach((k) => VC.db.remove(k));
    }
  };

  /* ---------- Users & follows ---------- */

  data.users = {
    all: () => VC.db.get('users', []),
    byId(id) { return data.users.all().find((u) => u.id === id) || null; },
    follows() { return VC.db.get('vb_follows', {}); },
    isFollowing(id) {
      const f = data.users.follows();
      return !!((f.me && f.me.following || []).includes(id));
    },
    toggleFollow(id) {
      const f = data.users.follows();
      f.me = f.me || { following: [] };
      const list = f.me.following;
      const idx = list.indexOf(id);
      if (idx > -1) list.splice(idx, 1); else list.push(id);
      VC.db.set('vb_follows', f);
      data.activity.track(idx > -1 ? 1 : 2);
      return idx === -1;
    }
  };

  /* ---------- Posts, likes, comments, bookmarks ---------- */

  data.posts = {
    all: () => VC.db.get('posts', []),
    byId(id) { return data.posts.all().find((p) => String(p.id) === String(id)) || null; },
    saveAll(list) { VC.db.set('posts', list); },

    add(post) {
      const posts = data.posts.all();
      posts.unshift(post);
      data.posts.saveAll(posts);
      data.activity.track(8);
      return post;
    },

    remove(id) {
      data.posts.saveAll(data.posts.all().filter((p) => String(p.id) !== String(id)));
    },

    update(id, patch) {
      const posts = data.posts.all();
      const p = posts.find((x) => String(x.id) === String(id));
      if (p) Object.assign(p, patch);
      data.posts.saveAll(posts);
      return p;
    },

    toggleLike(id) {
      const posts = data.posts.all();
      const p = posts.find((x) => String(x.id) === String(id));
      if (!p) return false;
      p.likedByMe = !p.likedByMe;
      p.likes = Math.max(0, (p.likes || 0) + (p.likedByMe ? 1 : -1));
      data.posts.saveAll(posts);
      if (p.likedByMe) data.activity.track(1);
      return p.likedByMe;
    },

    toggleBookmark(id) {
      const posts = data.posts.all();
      const p = posts.find((x) => String(x.id) === String(id));
      if (!p) return false;
      p.savedByMe = !p.savedByMe;
      data.posts.saveAll(posts);
      return p.savedByMe;
    },

    saved() { return data.posts.all().filter((p) => p.savedByMe); },

    addComment(id, text) {
      const posts = data.posts.all();
      const p = posts.find((x) => String(x.id) === String(id));
      if (!p) return null;
      const comment = { id: VC.uid(), author: data.profile.get().name, text, time: Date.now(), replies: [] };
      p.comments = p.comments || [];
      p.comments.push(comment);
      data.posts.saveAll(posts);
      data.activity.track(3);
      return comment;
    },

    addReply(id, commentId, text) {
      const posts = data.posts.all();
      const p = posts.find((x) => String(x.id) === String(id));
      if (!p) return null;
      const c = (p.comments || []).find((c) => c.id === commentId);
      if (!c) return null;
      c.replies = c.replies || [];
      const reply = { id: VC.uid(), author: data.profile.get().name, text, time: Date.now() };
      c.replies.push(reply);
      data.posts.saveAll(posts);
      data.activity.track(2);
      return reply;
    }
  };

  /* ---------- Groups ---------- */

  data.groups = {
    all: () => VC.db.get('groups', []),
    byId(id) { return data.groups.all().find((g) => String(g.id) === String(id)) || null; },
    saveAll(list) { VC.db.set('groups', list); },

    add(group) {
      const groups = data.groups.all();
      groups.unshift(group);
      data.groups.saveAll(groups);
      data.activity.track(10);
      return group;
    },

    update(id, patch) {
      const groups = data.groups.all();
      const g = groups.find((x) => String(x.id) === String(id));
      if (g) Object.assign(g, patch);
      data.groups.saveAll(groups);
      return g;
    },

    remove(id) {
      data.groups.saveAll(data.groups.all().filter((g) => String(g.id) !== String(id)));
    },

    isMember(id) {
      const g = data.groups.byId(id);
      return !!(g && (g.members || []).includes('me'));
    },

    toggleMembership(id) {
      const groups = data.groups.all();
      const g = groups.find((x) => String(x.id) === String(id));
      if (!g) return false;
      g.members = g.members || [];
      const idx = g.members.indexOf('me');
      if (idx > -1) g.members.splice(idx, 1); else g.members.push('me');
      data.groups.saveAll(groups);
      data.activity.track(idx > -1 ? 0 : 5);
      return idx === -1;
    }
  };

  /* ---------- Messaging (private + group) ---------- */

  const chatKey = (convId) => [convId.slice(2), 'me'].sort().join('-');

  function withMessages(convId, fn) {
    let result;
    if (convId[0] === 'g') {
      const groups = data.groups.all();
      const g = groups.find((x) => String(x.id) === String(convId.slice(2)));
      if (!g) return result;
      g.messages = g.messages || [];
      result = fn(g.messages);
      data.groups.saveAll(groups);
    } else {
      const all = VC.db.get('privateChats', {});
      const key = chatKey(convId);
      const list = (all[key] = all[key] || []);
      result = fn(list);
      VC.db.set('privateChats', all);
    }
    return result;
  }

  data.messages = {
    list(convId) {
      return convId[0] === 'g'
        ? ((data.groups.byId(convId.slice(2)) || {}).messages || [])
        : (VC.db.get('privateChats', {})[chatKey(convId)] || []);
    },

    send(convId, msg) {
      withMessages(convId, (list) => list.push(msg));
      data.activity.track(2);
      return msg;
    },

    remove(convId, msgId) {
      withMessages(convId, (list) => {
        const idx = list.findIndex((m) => m.id === msgId);
        if (idx > -1) list.splice(idx, 1);
      });
    },

    react(convId, msgId, emoji) {
      withMessages(convId, (list) => {
        const m = list.find((x) => x.id === msgId);
        if (!m) return;
        m.reactions = m.reactions || [];
        const idx = m.reactions.indexOf(emoji);
        if (idx > -1) m.reactions.splice(idx, 1); else m.reactions.push(emoji);
      });
    },

    markSeenUpTo(convId, msgId) {
      withMessages(convId, (list) => {
        const cutoff = msgId ? list.findIndex((x) => x.id === msgId) : list.length - 1;
        list.forEach((m, i) => {
          if (m.sender === 'You' && !m.seen && i <= cutoff) m.seen = true;
        });
      });
    },

    clear(convId) {
      withMessages(convId, (list) => { list.length = 0; });
    }
  };

  /* ---------- Conversations (unified list for the chats screen) ---------- */

  data.conversations = {
    list() {
      const me = data.profile.get();
      const out = [];

      data.users.all().forEach((u) => {
        const convId = 'u:' + u.id;
        const msgs = data.messages.list(convId);
        const last = msgs[msgs.length - 1];
        out.push({
          convId, kind: 'private', id: u.id, name: u.name, image: u.image,
          lastText: last ? (last.voice ? '🎤 Voice message' : (last.file && !last.text ? '📷 Photo' : last.text)) : (u.lastMessage || 'Say hello 👋'),
          lastTs: last ? last.time : (u.time || Date.now() - 86400000),
          unread: u.unread || 0
        });
      });

      data.groups.all().filter((g) => (g.members || []).includes('me')).forEach((g) => {
        const convId = 'g:' + g.id;
        const msgs = g.messages || [];
        const last = msgs[msgs.length - 1];
        out.push({
          convId, kind: 'group', id: g.id, name: g.name, image: g.image,
          lastText: last ? (last.sender + ': ' + (last.voice ? '🎤 Voice message' : (last.file && !last.text ? '📷 Photo' : last.text))) : 'Group created',
          lastTs: last ? last.time : (g.time || Date.now()),
          unread: 0
        });
      });

      return out.sort((a, b) => b.lastTs - a.lastTs);
    },

    markUserRead(userId) {
      const users = data.users.all();
      const u = users.find((x) => x.id === userId);
      if (u && u.unread) { u.unread = 0; VC.db.set('users', users); }
    }
  };

  /* ---------- Stories (24h expiry) ---------- */

  const STORY_TTL = 24 * 3600 * 1000;

  data.stories = {
    prune() {
      const fresh = VC.db.get('stories', []).filter((s) => Date.now() - s.createdAt < STORY_TTL);
      VC.db.set('stories', fresh);
      return fresh;
    },
    active() { return data.stories.prune(); },
    mine() { return data.stories.prune().filter((s) => s.userId === 'me'); },
    add(story) {
      const list = VC.db.get('stories', []);
      list.push(story);
      VC.db.set('stories', list);
      data.activity.track(6);
      return story;
    },
    markViewed(id) {
      const list = VC.db.get('stories', []);
      const s = list.find((x) => x.id === id);
      if (s) s.viewed = true;
      VC.db.set('stories', list);
    }
  };

  /* ---------- Notifications ---------- */

  data.notifications = {
    all: () => VC.db.get('notifications', []),
    unreadCount() { return data.notifications.all().filter((n) => !n.read).length; },
    add(n) {
      const list = VC.db.get('notifications', []);
      list.unshift(Object.assign({ id: VC.uid(), ts: Date.now(), read: false }, n));
      VC.db.set('notifications', list.slice(0, 50));
      VC.shell && VC.shell.refreshBadges();
      return n;
    },
    markAllRead() {
      VC.db.set('notifications', data.notifications.all().map((n) => Object.assign(n, { read: true })));
      VC.shell && VC.shell.refreshBadges();
    }
  };

  /* ---------- Activity, streaks, badges ---------- */

  const BADGES = [
    { id: 'first-post', label: 'First Vibe', icon: 'award', test: (a) => a.posts >= 1 },
    { id: 'chatty', label: 'Chatty', icon: 'message-circle', test: (a) => a.messages >= 5 },
    { id: 'socialite', label: 'Socialite', icon: 'users', test: (a) => a.joins >= 1 },
    { id: 'streak-3', label: 'On Fire', icon: 'flame', test: (a) => a.streak >= 3 },
    { id: 'all-rounder', label: 'All-rounder', icon: 'star', test: (a) => a.score >= 50 }
  ];

  data.activity = {
    BADGES,
    get() {
      return VC.db.get('vc_activity', { score: 0, streak: 0, lastDay: '', posts: 0, messages: 0, joins: 0, badges: [] });
    },
    save(a) { VC.db.set('vc_activity', a); },
    track(points, kind) {
      const a = data.activity.get();
      a.score += points;
      if (kind === 'post') a.posts += 1;
      if (kind === 'message') a.messages += 1;
      if (kind === 'join') a.joins += 1;
      data.activity.save(a);
      data.activity.checkBadges();
      VC.shell && VC.shell.refreshBadges();
    },
    dayStreak() {
      const a = data.activity.get();
      const today = new Date().toDateString();
      if (a.lastDay === today) return a.streak;
      const yesterday = new Date(Date.now() - 86400000).toDateString();
      a.streak = a.lastDay === yesterday ? a.streak + 1 : 1;
      a.lastDay = today;
      data.activity.save(a);
      data.activity.checkBadges();
      return a.streak;
    },
    checkBadges() {
      const a = data.activity.get();
      BADGES.forEach((b) => {
        if (!a.badges.includes(b.id) && b.test(a)) {
          a.badges.push(b.id);
          VC.toast('Badge unlocked: ' + b.label + ' 🏅', 'success');
        }
      });
      data.activity.save(a);
    }
  };

  /* ---------- Settings & theme ---------- */

  const DEFAULT_SETTINGS = { theme: 'auto', accent: 'indigo', privacy: { privateProfile: false, readReceipts: true, showTyping: true } };

  data.settings = {
    get() { return Object.assign({}, DEFAULT_SETTINGS, VC.db.get('vc_settings', {})); },
    set(patch) {
      const s = Object.assign(data.settings.get(), patch);
      VC.db.set('vc_settings', s);
      VC.theme && VC.theme.apply(s);
      return s;
    },
    reset() { VC.db.remove('vc_settings'); }
  };

  data.wipeAll = function () {
    ['users', 'groups', 'posts', 'stories', 'notifications', 'privateChats', 'vb_follows', 'vc_activity', 'vc_settings', 'vc_seeded_v2', 'postsSeeded'].forEach((k) => VC.db.remove(k));
    data.profile.wipe();
  };

  VC.data = data;
})();
