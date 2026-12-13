import { hasSupabase, supabase } from "./supabase.js";
import { demoBackend } from "./demo.js";

const POST_SELECT = "id, user_id, content, mood, image_url, created_at, author:profiles!posts_user_id_fkey(id, username, display_name, avatar_url), likes(post_id), comments(count)";

function decoratePost(row, sessionUserId) {
  return {
    id: row.id,
    user_id: row.user_id,
    content: row.content,
    mood: row.mood,
    image_url: row.image_url,
    created_at: row.created_at,
    author: row.author,
    likes: row.likes?.length ?? 0,
    comments: row.comments?.[0]?.count ?? 0,
    liked: false
  };
}

async function likedSet(postIds, sessionUserId) {
  if (!sessionUserId || !postIds.length) return new Set();
  const { data } = await supabase.from("post_likes").select("post_id").in("post_id", postIds).eq("user_id", sessionUserId);
  return new Set((data || []).map((r) => r.post_id));
}

function supa() {
  if (!hasSupabase) throw new Error("Supabase is not configured.");
  return supabase;
}

async function currentUserId() {
  const { data } = await supa().auth.getUser();
  return data.user?.id || null;
}

const supabaseBackend = {
  isDemo: false,

  async getSession() {
    const { data } = await supa().auth.getSession();
    const authUser = data.session?.user;
    if (!authUser) return { user: null };
    const { data: profile } = await supa().from("profiles").select("*").eq("id", authUser.id).single();
    return { user: profile ? { ...profile, email: authUser.email } : { id: authUser.id, email: authUser.email, display_name: authUser.user_metadata?.display_name || "", username: authUser.user_metadata?.username || "", avatar_url: "", bio: "", topics: [], onboarded: false } };
  },

  async sendOtp(email) {
    const { error } = await supa().auth.signInWithOtp({ email, options: { shouldCreateUser: true } });
    if (error) throw error;
    return { email };
  },

  async verifyOtp(email, code) {
    const { error } = await supa().auth.verifyOtp({ email, token: code, type: "email" });
    if (error) throw error;
    return this.getSession();
  },

  async signUp({ email, password, username, display_name }) {
    const { data, error } = await supa().auth.signUp({ email, password, options: { data: { username, display_name } } });
    if (error) throw error;
    return { needsOtp: true, email };
  },

  async signInWithGoogle() {
    const { error } = await supa().auth.signInWithOAuth({ provider: "google" });
    if (error) throw error;
    return {};
  },

  async signOut() { await supa().auth.signOut(); },

  async updateProfile(patch) {
    const uid = await currentUserId();
    const { data, error } = await supa().from("profiles").update(patch).eq("id", uid).select().single();
    if (error) {
      if (error.code === "23505") throw new Error("That username is taken. Try another.");
      throw error;
    }
    return { user: data };
  },

  async completeOnboarding(topics) {
    const uid = await currentUserId();
    const { error } = await supa().rpc("complete_onboarding", { picked_topics: topics });
    if (error) {
      await supa().from("profiles").update({ topics, onboarded: true }).eq("id", uid);
      const bots = await supa().from("profiles").select("id").eq("is_bot", true).overlaps("topics", topics).limit(6);
      if (bots.data?.length) await supa().from("follows").insert(bots.data.map((b) => ({ follower_id: uid, following_id: b.id })));
    }
    return this.getSession();
  },

  async getFeed() {
    const uid = await currentUserId();
    const following = uid ? await supa().from("follows").select("following_id").eq("follower_id", uid) : { data: [] };
    const ids = (following.data || []).map((f) => f.following_id).concat(uid ? [uid] : []);
    if (!ids.length) return [];
    const { data, error } = await supa().from("posts").select(POST_SELECT).in("user_id", ids).order("created_at", { ascending: false }).limit(60);
    if (error) throw error;
    const liked = await likedSet(data.map((p) => p.id), uid);
    const cutoff = Date.now() - 24 * 3600 * 1000;
    const recent = data.filter((p) => new Date(p.created_at).getTime() > cutoff);
    let feed = [...recent];
    if (feed.length < 10) {
      const older = data.filter((p) => new Date(p.created_at).getTime() <= cutoff)
        .sort((a, b) => (b.likes?.length ?? 0) - (a.likes?.length ?? 0));
      feed = feed.concat(older.slice(0, Math.max(0, 10 - feed.length)));
    }
    return feed.map((row) => {
      const post = decoratePost(row, uid);
      post.liked = liked.has(row.id);
      return post;
    });
  },

  async getUserPosts(userId) {
    const uid = await currentUserId();
    const { data, error } = await supa().from("posts").select(POST_SELECT).eq("user_id", userId).order("created_at", { ascending: false });
    if (error) throw error;
    const liked = await likedSet(data.map((p) => p.id), uid);
    return data.map((row) => { const p = decoratePost(row, uid); p.liked = liked.has(row.id); return p; });
  },

  async getPost(postId) {
    const uid = await currentUserId();
    const { data, error } = await supa().from("posts").select(POST_SELECT).eq("id", postId).single();
    if (error) throw error;
    const liked = await likedSet([postId], uid);
    const post = decoratePost(data, uid);
    post.liked = liked.has(postId);
    return post;
  },

  async createPost({ content, mood, image_url }) {
    const uid = await currentUserId();
    const { data, error } = await supa().from("posts").insert({ user_id: uid, content: content.trim(), mood, image_url: image_url || null }).select(POST_SELECT).single();
    if (error) {
      if (error.code === "23514" || String(error.message).includes("rate")) throw new Error("Slow down — max 5 vibes per hour.");
      throw error;
    }
    const post = decoratePost(data, uid);
    post.liked = false;
    return post;
  },

  async toggleLike(postId) {
    const uid = await currentUserId();
    const { data: existing } = await supa().from("post_likes").select("post_id").eq("post_id", postId).eq("user_id", uid).maybeSingle();
    if (existing) await supa().from("post_likes").delete().eq("post_id", postId).eq("user_id", uid);
    else await supa().from("post_likes").insert({ post_id: postId, user_id: uid });
    const { count } = await supa().from("post_likes").select("*", { count: "exact", head: true }).eq("post_id", postId);
    return { liked: !existing, likes: count ?? 0 };
  },

  async getComments(postId) {
    const { data, error } = await supa().from("comments").select("id, post_id, content, created_at, author:profiles!comments_user_id_fkey(id, username, display_name, avatar_url)").eq("post_id", postId).order("created_at");
    if (error) throw error;
    return data;
  },

  async addComment(postId, content) {
    const uid = await currentUserId();
    const { data, error } = await supa().from("comments").insert({ post_id: postId, user_id: uid, content: content.trim() }).select("id, post_id, content, created_at, author:profiles!comments_user_id_fkey(id, username, display_name, avatar_url)").single();
    if (error) throw error;
    return data;
  },

  async toggleFollow(userId) {
    const uid = await currentUserId();
    const { data: existing } = await supa().from("follows").select("following_id").eq("follower_id", uid).eq("following_id", userId).maybeSingle();
    if (existing) await supa().from("follows").delete().eq("follower_id", uid).eq("following_id", userId);
    else await supa().from("follows").insert({ follower_id: uid, following_id: userId });
    return { following: !existing };
  },

  async search(q) {
    const uid = await currentUserId();
    const users = await supa().from("profiles").select("id, username, display_name, avatar_url, bio").ilike("username", `%${q}%`).limit(10);
    const posts = await supa().from("posts").select(POST_SELECT).ilike("content", `%${q}%`).limit(10);
    return { users: users.data || [], posts: (posts.data || []).map((row) => decoratePost(row, uid)) };
  },

  async getUser(userId) {
    const uid = await currentUserId();
    const { data, error } = await supa().from("profiles").select("*").eq("id", userId).single();
    if (error) throw error;
    const [followers, followingCount, posts] = await Promise.all([
      supa().from("follows").select("*", { count: "exact", head: true }).eq("following_id", userId),
      supa().from("follows").select("*", { count: "exact", head: true }).eq("follower_id", userId),
      supa().from("posts").select("*", { count: "exact", head: true }).eq("user_id", userId)
    ]);
    const { data: rel } = uid ? await supa().from("follows").select("following_id").eq("follower_id", uid).eq("following_id", userId).maybeSingle() : { data: null };
    return { ...data, followers: followers.count ?? 0, following: followingCount.count ?? 0, posts: posts.count ?? 0, is_following: Boolean(rel) };
  },

  async getConversations() {
    const uid = await currentUserId();
    const { data: convs } = await supa().from("conversations").select("id, participant_a, participant_b").or(`participant_a.eq.${uid},participant_b.eq.${uid}`);
    const result = [];
    for (const c of convs || []) {
      const otherId = c.participant_a === uid ? c.participant_b : c.participant_a;
      const { data: other } = await supa().from("profiles").select("id, username, display_name, avatar_url").eq("id", otherId).single();
      const { data: last } = await supa().from("messages").select("content, created_at").eq("conversation_id", c.id).order("created_at", { ascending: false }).limit(1);
      result.push({ id: c.id, other, last: last?.[0] || null, unread: 0 });
    }
    return result.sort((a, b) => new Date(b.last?.created_at || 0) - new Date(a.last?.created_at || 0));
  },

  async openConversation(otherUserId) {
    const { data, error } = await supa().rpc("open_conversation", { other_user: otherUserId });
    if (error) throw error;
    return data;
  },

  async getMessages(conversationId) {
    const uid = await currentUserId();
    const { data, error } = await supa().from("messages").select("id, conversation_id, sender_id, content, created_at").eq("conversation_id", conversationId).order("created_at");
    if (error) throw error;
    return data.map((m) => ({ ...m, mine: m.sender_id === uid }));
  },

  async sendMessage(conversationId, content) {
    const uid = await currentUserId();
    const { data, error } = await supa().from("messages").insert({ conversation_id: conversationId, sender_id: uid, content: content.trim() }).select().single();
    if (error) throw error;
    return { ...data, mine: true };
  },

  async getStories() {
    const { data, error } = await supa().from("stories").select("id, user_id, image_url, caption, created_at, author:profiles!stories_user_id_fkey(id, username, display_name, avatar_url)").gte("created_at", new Date(Date.now() - 24 * 3600 * 1000).toISOString()).order("created_at", { ascending: false });
    if (error) throw error;
    return data;
  },

  async addStory({ image_url, caption }) {
    const uid = await currentUserId();
    const { data, error } = await supa().from("stories").insert({ user_id: uid, image_url, caption: caption || "" }).select().single();
    if (error) throw error;
    return data;
  },

  async getNotifications() {
    const uid = await currentUserId();
    const { data, error } = await supa().from("notifications").select("id, user_id, type, post_id, created_at, read, actor:profiles!notifications_actor_id_fkey(id, username, display_name, avatar_url), post:posts(id, content)").eq("user_id", uid).order("created_at", { ascending: false }).limit(50);
    if (error) throw error;
    return data;
  },

  async markNotificationsRead() {
    const uid = await currentUserId();
    await supa().from("notifications").update({ read: true }).eq("user_id", uid).eq("read", false);
  },

  async report(payload) {
    const uid = await currentUserId();
    await supa().from("reports").insert({ ...payload, reporter_id: uid });
  },

  async block(userId) {
    const uid = await currentUserId();
    await supa().from("blocks").insert({ blocker_id: uid, blocked_id: userId });
  },

  async isBlocked() { return false; },

  async myRecentPostTimes() {
    const uid = await currentUserId();
    if (!uid) return [];
    const hourAgo = new Date(Date.now() - 3600 * 1000).toISOString();
    const { count } = await supa().from("posts").select("*", { count: "exact", head: true }).eq("user_id", uid).gte("created_at", hourAgo);
    return Array(count || 0).fill(new Date().toISOString());
  }
};

export const db = hasSupabase ? supabaseBackend : demoBackend;
export { demoBackend };
