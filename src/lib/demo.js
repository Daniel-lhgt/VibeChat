import { MAX_POSTS_PER_HOUR, TOPICS } from "./constants.js";

const KEY = "vibechat-db-v2";
const SESSION_KEY = "vibechat-session-v2";

export const BOTS = [
  ["nightowl", "Night Owl", "wellness", "Up at 3AM so you do not have to be. Late night thoughts, soft music, zero judgment."],
  ["techguru", "Tech Guru", "tech", "Shipping code and breaking prod since 2014. Ask me anything about the craft."],
  ["pixelpoet", "Pixel Poet", "art", "I turn feelings into pixels. Illustrator, daydreamer, coffee-powered."],
  ["midnightchef", "Midnight Chef", "food", "If it is past 10PM and you are cooking, we are already friends."],
  ["wanderlens", "Wander Lens", "travel", "One backpack, forty countries, a camera that never sleeps."],
  ["beastmodeb", "Beast Mode B", "fitness", "Your only competition is who you were yesterday. Let us move."],
  ["vinylvesta", "Vinyl Vesta", "music", "Spinning records older than your dad. Warm sound, warm heart."],
  ["glitchqueen", "Glitch Queen", "gaming", "Speedrunner. Pixel artist. Final boss of chaotic energy."],
  ["couturekai", "Couture Kai", "fashion", "Fashion is armor for the day. Fit checks and fabric talk daily."],
  ["pageburner", "Page Burner", "books", "100 books a year and I cry at all of them. Recs welcome."],
  ["zenzoey", "Zen Zoey", "wellness", "Breathe in, scroll out. Tiny habits, huge calm."],
  ["devdante", "Dev Dante", "tech", "Backend sorcerer. I speak fluent SQL and mild sarcasm."],
  ["inkandiron", "Ink & Iron", "art", "Tattoo artist by day, sketch gremlin by night."],
  ["lofilyra", "Lo-fi Lyra", "music", "Beats to study and heal to. New drop every Friday."],
  ["trailblazertee", "Trailblazer Tee", "travel", "Mountain trails and city lights. Where to next?"],
  ["liftlawrence", "Lift Lawrence", "fitness", "Form over ego. PRs over excuses."],
  ["ramenreporter", "Ramen Reporter", "food", "Rating every bowl in the city, one slurp at a time."],
  ["arcadecass", "Arcade Cass", "gaming", "High score holder since 2009. Indie games only, no mercy."],
  ["stitchsofia", "Stitch Sofia", "fashion", "Thrift flips and slow fashion. Style is a loop, not a race."],
  ["quietquill", "Quiet Quill", "books", "Poetry, paperbacks, and rainy day margins."],
  ["claritycleo", "Clarity Cleo", "wellness", "Therapist-in-training sharing gentle reminders."],
  ["startupsofia", "Startup Sam", "tech", "Building in public. Wins, failures, and coffee budgets."],
  ["muralmax", "Mural Max", "art", "Big walls, bigger colors. Street art hunter."],
  ["bassdropbee", "Bassdrop Bee", "music", "If it slaps, I post it. Festival circuit veteran."],
  ["yogiyara", "Yogi Yara", "wellness", "Sunrise flows and moonlight stretches."],
  ["foodtruckfed", "Food Truck Fed", "food", "Chasing the best street food in every zip code."],
  ["cozygamerco", "Cozy Gamer Co", "gaming", "Farming sims, soft puzzles, zero rage."],
  ["runwayray", "Runway Ray", "fashion", "Deconstructing runway looks for real humans."],
  ["silkenshelf", "Silken Shelf", "books", "Fantasy worlds and annotated edges."],
  ["cloudchasercc", "Cloud Chaser", "travel", "Chasing sunsets across time zones."],
  ["mindmusclenm", "Mind Muscle", "fitness", "Training the body and the brain, one rep at a time."]
];

const POST_POOL = [
  "Late night thoughts hit different. Anyone else still up? 😌",
  "Small win today: I finally finished the thing I kept postponing. 🔥",
  "Reminder: you are not behind. You are on your own timeline. 🧠",
  "Just watched the sunrise and I am emotionally unavailable for negativity today. 😌",
  "Hot take: boredom is a feature, not a bug. 💀",
  "Posted my first piece in months. Be gentle, be honest. 🎨",
  "New playlist just dropped. It is 2AM and I am feeling seen. 🎵",
  "Ran my first 5k without stopping. I am unstoppable and also cannot walk. 🏋️",
  "Found a tiny noodle place with 6 seats and the best broth in the city. 🍜",
  "Airport coffee, gate 12, no plan. Perfect. ✈️",
  "Beat the boss that ruined my week. I am free. 🎮",
  "Thrifted a jacket that makes me look like a main character. 👗",
  "Chapter 47 broke me. That is all. 📚",
  "Five minutes of breathing changed my whole morning. 🧘",
  "Debugged for 6 hours. The bug was one typo. I am at peace. 💀",
  "Sketching strangers at the cafe again. It is my love language. 🎨",
  "This bassline is living rent free in my head. 🎵",
  "Leg day survived. Character developed. 🏋️",
  "The best meals have no menu and no wifi. 🍜",
  "Somewhere over the ocean right now and feeling tiny in a good way. ✈️",
  "Cozy game, rain sounds, blanket. Peak weekend. 🎮",
  "Tailored a $12 thrift blazer into a $400 look. Receipts soon. 👗",
  "Annotating my favorite book for the fourth time. 📚",
  "Deleted the app, touched grass, came back kinder. 🧘",
  "Shipped my side project. It has 3 users and I am thrilled. 🔥",
  "Painted over my old mural. The wall deserved a second chance. 🎨",
  "Found an unreleased track and I cannot stop replaying it. 🎵",
  "Morning run > morning scroll. Try it once. 🏋️",
  "Grandma's recipe, tested at midnight, approved by everyone. 🍜",
  "Missed my flight, found a better story. ✈️",
  "Speedran a game I love and shaved 40 seconds off. Grinding pays. 🎮",
  "Layering season is the best season. Fight me. 👗",
  "Reading poetry out loud changed how I write. Try it. 📚",
  "Your daily reminder to unclench your jaw and drop your shoulders. 🧘",
  "First post here. This place feels different. 😌",
  "Tell me one good thing that happened today. I will start: I finally slept 8 hours. 😌"
];

const BOT_COMMENTS = [
  "This is the energy I needed today 🔥",
  "Okay this is so real 😌",
  "First!! Welcome, you are going to love it here ✨",
  "Saving this one. Thank you 🧠",
  "Screaming. Crying. Throwing up (positive) 💀",
  "Needed this more than you know 💜",
  "The vibes are immaculate",
  "Facts. No notes.",
  "Tell me more, I am invested",
  "This deserves way more love"
];

const BOT_REPLIES = [
  "Ha! That is exactly what I was thinking.",
  "Okay wait, tell me everything.",
  "That is such a you thing to say 😄",
  "Big agree. Keep me posted!",
  "You always have the best takes.",
  "Vibes received and appreciated ✨",
  "One day we are collaborating on something, I can feel it.",
  "This made my night, genuinely."
];

function uid(prefix) { return prefix + "_" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36); }
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function shuffle(arr) { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function hoursAgo(h) { return new Date(Date.now() - h * 3600 * 1000).toISOString(); }
function avatarFor(seed) { return `https://i.pravatar.cc/150?img=${seed}`; }

function seedDatabase() {
  const now = Date.now();
  const users = [];
  const posts = [];
  const likes = [];
  const comments = [];
  const follows = [];
  const messages = [];
  const conversations = [];
  const stories = [];
  const notifications = [];

  BOTS.forEach(([username, name, topic, bio], i) => {
    const id = `bot_${i + 1}`;
    users.push({ id, username, display_name: name, bio, topics: [topic], is_bot: true, avatar_url: avatarFor((i % 60) + 1), created_at: hoursAgo(24 * 30) });
    const postCount = 2 + (i % 2);
    for (let p = 0; p < postCount; p++) {
      const hours = 2 + ((i * 7 + p * 13) % 70) + (p === 0 ? 0 : 48);
      const mood = pick(["fire", "calm", "skull", "brain", "sad"]);
      posts.push({
        id: uid("p"), user_id: id,
        content: POST_POOL[(i * 2 + p) % POST_POOL.length],
        mood, image_url: p === 0 && i % 3 === 0 ? `https://picsum.photos/seed/vibe${i}${p}/900/600` : null,
        created_at: new Date(now - hours * 3600 * 1000).toISOString()
      });
    }
    if (i % 4 === 0) {
      stories.push({ id: uid("s"), user_id: id, image_url: `https://picsum.photos/seed/story${i}/720/1280`, caption: pick(["Today's mood ✨", "On repeat 🎵", "Behind the scenes", "brb vibing"]), created_at: new Date(now - (i % 6) * 3600 * 1000).toISOString() });
    }
  });

  posts.forEach((post, idx) => {
    const likers = shuffle(users.map((u) => u.id)).slice(0, 4 + ((idx * 13) % 26));
    likers.forEach((user_id) => likes.push({ post_id: post.id, user_id }));
    if (idx % 3 === 0) {
      comments.push({ id: uid("c"), post_id: post.id, user_id: pick(users).id, content: pick(BOT_COMMENTS), created_at: hoursAgo(1 + (idx % 20)) });
    }
  });

  return { users, posts, likes, comments, follows, conversations, messages, stories, notifications, botActivityAt: now, version: 2 };
}

let db = null;
let pendingOtp = null;

function load() {
  if (db) return db;
  try { db = JSON.parse(localStorage.getItem(KEY)) || null; } catch (e) { db = null; }
  if (!db || db.version !== 2) { db = seedDatabase(); persist(); }
  return db;
}

function persist() { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) {} }

function session() {
  try { return JSON.parse(localStorage.getItem(SESSION_KEY)); } catch (e) { return null; }
}
function setSession(id) {
  if (id) localStorage.setItem(SESSION_KEY, JSON.stringify(id));
  else localStorage.removeItem(SESSION_KEY);
}

function publicUser(u) {
  if (!u) return null;
  const { is_bot, ...rest } = u;
  return rest;
}

function userById(id) { return db.users.find((u) => u.id === id); }
function me() { return userById(session()); }
function likeCount(postId) { return db.likes.filter((l) => l.post_id === postId).length; }
function commentCount(postId) { return db.comments.filter((c) => c.post_id === postId).length; }
function isLiked(postId) { const s = session(); return Boolean(s && db.likes.some((l) => l.post_id === postId && l.user_id === s)); }
function isFollowing(userId) { const s = session(); return Boolean(s && db.follows.some((f) => f.follower_id === s && f.following_id === userId)); }

function decorate(post) {
  const author = userById(post.user_id);
  return { ...post, author: publicUser(author), likes: likeCount(post.id), comments: commentCount(post.id), liked: isLiked(post.id), following_author: isFollowing(post.user_id) };
}

function simulateBotActivity() {
  const hoursSince = (Date.now() - db.botActivityAt) / 3600000;
  if (hoursSince < 3) return;
  db.botActivityAt = Date.now();
  const count = 1 + Math.floor(Math.random() * 2);
  for (let i = 0; i < count; i++) {
    const bot = pick(db.users.filter((u) => u.is_bot));
    db.posts.push({ id: uid("p"), user_id: bot.id, content: pick(POST_POOL), mood: pick(["fire", "calm", "skull", "brain", "sad"]), image_url: Math.random() < 0.25 ? `https://picsum.photos/seed/live${Date.now()}${i}/900/600` : null, created_at: new Date(Date.now() - Math.floor(Math.random() * 90) * 60000).toISOString() });
  }
  persist();
}

export const demoBackend = {
  isDemo: true,
  async getSession() {
    load();
    simulateBotActivity();
    return me() ? { user: publicUser(me()) } : { user: null };
  },

  async sendOtp(email) {
    load();
    pendingOtp = String(Math.floor(100000 + Math.random() * 900000));
    return { email, demoCode: pendingOtp };
  },

  async verifyOtp(email, code) {
    load();
    if (!pendingOtp || code !== pendingOtp) throw new Error("That code is not right. Check and try again.");
    const user = db.users.find((u) => u.email === email && !u.is_bot);
    pendingOtp = null;
    setSession(user.id);
    return { user: publicUser(user) };
  },

  async signUp({ email, password, username, display_name }) {
    load();
    if (db.users.some((u) => u.username === username && !u.is_bot)) throw new Error("That username is taken. Try another.");
    const user = { id: uid("u"), email, password, username, display_name, bio: "", topics: [], is_bot: false, avatar_url: avatarFor(1 + Math.floor(Math.random() * 60)), created_at: new Date().toISOString() };
    db.users.push(user);
    BOTS.slice(0, 3).forEach(([botUsername]) => {
      const bot = db.users.find((u) => u.username === botUsername);
      db.follows.push({ follower_id: user.id, following_id: bot.id });
    });
    persist();
    return { needsOtp: true, email };
  },

  async signInWithGoogle() {
    load();
    let user = db.users.find((u) => u.email === "you@gmail.com" && !u.is_bot);
    if (!user) {
      user = { id: uid("u"), email: "you@gmail.com", username: "you", display_name: "You", bio: "", topics: [], is_bot: false, avatar_url: avatarFor(12), created_at: new Date().toISOString() };
      db.users.push(user);
      persist();
    }
    setSession(user.id);
    return { user: publicUser(user) };
  },

  async signOut() { setSession(null); },

  async updateProfile(patch) {
    load();
    if (patch.username !== undefined) {
      const uname = String(patch.username).toLowerCase();
      if (!/^[a-z0-9_]{3,20}$/.test(uname)) throw new Error("Username must be 3\u201320 characters: lowercase letters, numbers, underscores.");
      if (db.users.some((u) => u.id !== me().id && String(u.username || "").toLowerCase() === uname)) throw new Error("That username is taken. Try another.");
      patch.username = uname;
    }
    Object.assign(me(), patch);
    persist();
    return { user: publicUser(me()) };
  },

  async completeOnboarding(topics) {
    load();
    const user = me();
    user.topics = topics;
    user.onboarded = true;
    db.users.filter((u) => u.is_bot && u.topics.some((t) => topics.includes(t))).slice(0, 6)
      .forEach((bot) => db.follows.push({ follower_id: user.id, following_id: bot.id }));
    persist();
    return { user: publicUser(user) };
  },

  async getFeed() {
    load();
    simulateBotActivity();
    const s = session();
    const blocked = db.blocks || [];
    const visible = db.posts.filter((p) => {
      if (blocked.includes(p.user_id)) return false;
      if (s && p.user_id === s) return true;
      return db.follows.some((f) => f.follower_id === s && f.following_id === p.user_id);
    });
    const cutoff = Date.now() - 24 * 3600 * 1000;
    const recent = visible.filter((p) => new Date(p.created_at).getTime() > cutoff).sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    let feed = [...recent];
    if (feed.length < 10) {
      const older = visible.filter((p) => new Date(p.created_at).getTime() <= cutoff)
        .sort((a, b) => likeCount(b.id) - likeCount(a.id));
      const boost = Math.max(0, 10 - feed.length);
      feed = feed.concat(shuffle(older).slice(0, Math.min(boost, Math.ceil(older.length / 2))));
    }
    return feed.map(decorate);
  },

  async getUserPosts(userId) {
    load();
    return db.posts.filter((p) => p.user_id === userId).sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).map(decorate);
  },

  async getPost(postId) {
    load();
    const post = db.posts.find((p) => p.id === postId);
    if (!post) throw new Error("This vibe does not exist.");
    return decorate(post);
  },

  async createPost({ content, mood, image_url }) {
    load();
    const s = session();
    const hourAgo = Date.now() - 3600000;
    const recentCount = db.posts.filter((p) => p.user_id === s && new Date(p.created_at).getTime() > hourAgo).length;
    if (recentCount >= MAX_POSTS_PER_HOUR) throw new Error(`Slow down — max ${MAX_POSTS_PER_HOUR} vibes per hour.`);
    const post = { id: uid("p"), user_id: s, content: content.trim(), mood, image_url: image_url || null, created_at: new Date().toISOString() };
    db.posts.unshift(post);
    const isFirst = db.posts.filter((p) => p.user_id === s).length === 1;
    persist();
    if (isFirst) this._botsEngage(post.id);
    return decorate(post);
  },

  _botsEngage(postId) {
    const engagers = shuffle(db.users.filter((u) => u.is_bot)).slice(0, 4 + Math.floor(Math.random() * 3));
    engagers.forEach((bot, i) => {
      const delay = 8000 + i * (60000 / engagers.length) * (0.5 + Math.random());
      setTimeout(() => {
        const post = db.posts.find((p) => p.id === postId);
        if (!post) return;
        if (!db.likes.some((l) => l.post_id === postId && l.user_id === bot.id)) {
          db.likes.push({ post_id: postId, user_id: bot.id });
          db.notifications.push({ id: uid("n"), user_id: post.user_id, actor_id: bot.id, type: "like", post_id: postId, created_at: new Date().toISOString(), read: false });
        }
        if (i < 2 && Math.random() < 0.8) {
          db.comments.push({ id: uid("c"), post_id: postId, user_id: bot.id, content: pick(BOT_COMMENTS), created_at: new Date().toISOString() });
        }
        persist();
        window.dispatchEvent(new CustomEvent("vibechat:db-change"));
      }, delay);
    });
  },

  async toggleLike(postId) {
    load();
    const s = session();
    const existing = db.likes.findIndex((l) => l.post_id === postId && l.user_id === s);
    let liked;
    if (existing >= 0) { db.likes.splice(existing, 1); liked = false; }
    else {
      db.likes.push({ post_id: postId, user_id: s });
      liked = true;
      const post = db.posts.find((p) => p.id === postId);
      if (post && post.user_id !== s) {
        db.notifications.push({ id: uid("n"), user_id: post.user_id, actor_id: s, type: "like", post_id: postId, created_at: new Date().toISOString(), read: false });
      }
    }
    persist();
    return { liked, likes: likeCount(postId) };
  },

  async getComments(postId) {
    load();
    return db.comments.filter((c) => c.post_id === postId).sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
      .map((c) => ({ ...c, author: publicUser(userById(c.user_id)) }));
  },

  async addComment(postId, content) {
    load();
    const s = session();
    const comment = { id: uid("c"), post_id: postId, user_id: s, content: content.trim(), created_at: new Date().toISOString() };
    db.comments.push(comment);
    const post = db.posts.find((p) => p.id === postId);
    if (post && post.user_id !== s) {
      db.notifications.push({ id: uid("n"), user_id: post.user_id, actor_id: s, type: "comment", post_id: postId, created_at: new Date().toISOString(), read: false });
    }
    persist();
    return { ...comment, author: publicUser(me()) };
  },

  async toggleFollow(userId) {
    load();
    const s = session();
    const idx = db.follows.findIndex((f) => f.follower_id === s && f.following_id === userId);
    if (idx >= 0) { db.follows.splice(idx, 1); persist(); return { following: false }; }
    db.follows.push({ follower_id: s, following_id: userId });
    persist();
    return { following: true };
  },

  async search(q) {
    load();
    const query = q.toLowerCase();
    return {
      users: db.users.filter((u) => (u.username.includes(query) || u.display_name.toLowerCase().includes(query)) && !db.blocks?.includes(u.id)).slice(0, 10).map((u) => ({ ...publicUser(u), following: isFollowing(u.id) })),
      posts: db.posts.filter((p) => p.content.toLowerCase().includes(query)).slice(0, 10).map(decorate)
    };
  },

  async getUser(userId) {
    load();
    const user = userById(userId);
    if (!user) throw new Error("Profile not found.");
    return { ...publicUser(user), followers: db.follows.filter((f) => f.following_id === userId).length, following: db.follows.filter((f) => f.follower_id === userId).length, is_following: isFollowing(userId), posts: db.posts.filter((p) => p.user_id === userId).length };
  },

  async getConversations() {
    load();
    const s = session();
    return db.conversations.filter((c) => c.participants.includes(s)).map((c) => {
      const other = userById(c.participants.find((p) => p !== s));
      const msgs = db.messages.filter((m) => m.conversation_id === c.id);
      return { id: c.id, other: publicUser(other), last: msgs[msgs.length - 1] || null, unread: 0 };
    }).sort((a, b) => new Date(b.last?.created_at || 0) - new Date(a.last?.created_at || 0));
  },

  async openConversation(otherUserId) {
    load();
    const s = session();
    let conv = db.conversations.find((c) => c.participants.includes(s) && c.participants.includes(otherUserId));
    if (!conv) { conv = { id: uid("cv"), participants: [s, otherUserId] }; db.conversations.push(conv); persist(); }
    return conv.id;
  },

  async getMessages(conversationId) {
    load();
    return db.messages.filter((m) => m.conversation_id === conversationId).sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
      .map((m) => ({ ...m, mine: m.sender_id === session() }));
  },

  async sendMessage(conversationId, content) {
    load();
    const s = session();
    const message = { id: uid("m"), conversation_id: conversationId, sender_id: s, content: content.trim(), created_at: new Date().toISOString() };
    db.messages.push(message);
    persist();
    const conv = db.conversations.find((c) => c.id === conversationId);
    const other = userById(conv.participants.find((p) => p !== s));
    if (other?.is_bot) {
      setTimeout(() => {
        db.messages.push({ id: uid("m"), conversation_id: conversationId, sender_id: other.id, content: pick(BOT_REPLIES), created_at: new Date().toISOString() });
        persist();
        window.dispatchEvent(new CustomEvent("vibechat:db-change"));
      }, 1500 + Math.random() * 2500);
    }
    return message;
  },

  async getStories() {
    load();
    const cutoff = Date.now() - 24 * 3600 * 1000;
    return db.stories.filter((st) => new Date(st.created_at).getTime() > cutoff).map((st) => ({ ...st, author: publicUser(userById(st.user_id)) }));
  },

  async addStory({ image_url, caption }) {
    load();
    const story = { id: uid("s"), user_id: session(), image_url, caption: caption || "", created_at: new Date().toISOString() };
    db.stories.push(story);
    persist();
    return story;
  },

  async getNotifications() {
    load();
    const s = session();
    return db.notifications.filter((n) => n.user_id === s).sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      .map((n) => ({ ...n, actor: publicUser(userById(n.actor_id)), post: db.posts.find((p) => p.id === n.post_id) ? { id: n.post_id, content: db.posts.find((p) => p.id === n.post_id).content } : null }));
  },

  async markNotificationsRead() {
    load();
    const s = session();
    db.notifications.filter((n) => n.user_id === s).forEach((n) => { n.read = true; });
    persist();
  },

  async report({ target_post_id, target_user_id, reason }) {
    load();
    db.reports = db.reports || [];
    db.reports.push({ id: uid("r"), reporter_id: session(), target_post_id: target_post_id || null, target_user_id: target_user_id || null, reason, created_at: new Date().toISOString() });
    persist();
  },

  async block(userId) {
    load();
    db.blocks = db.blocks || [];
    if (!db.blocks.includes(userId)) db.blocks.push(userId);
    persist();
  },

  async isBlocked(userId) { load(); return (db.blocks || []).includes(userId); },
  async myRecentPostTimes() {
    load();
    const s = session();
    return db.posts.filter((p) => p.user_id === s).map((p) => p.created_at);
  },
  async topics() { return TOPICS; }
};
