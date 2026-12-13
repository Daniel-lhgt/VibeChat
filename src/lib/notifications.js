import { isQuietHours } from "./formatters.js";
import { MAX_POSTS_PER_HOUR } from "./constants.js";

export function batchLikes(notifications) {
  const byPost = new Map();
  const others = [];
  for (const n of notifications) {
    if (n.type === "like" && (n.post || n.post_id)) {
      const key = n.post?.id || n.post_id;
      if (!byPost.has(key)) byPost.set(key, { ...n, post: n.post || { id: key }, actors: [] });
      byPost.get(key).actors.push(n.actor);
    } else {
      others.push(n);
    }
  }
  return [...byPost.values(), ...others].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
}

export function batchText(n) {
  if (n.type === "like" && n.actors) {
    const names = n.actors.map((a) => a?.display_name || a?.username || "Someone");
    const [first, ...rest] = names;
    if (rest.length === 0) return `${first} liked your vibe`;
    return `${first} and ${rest.length} other${rest.length > 1 ? "s" : ""} liked your vibe`;
  }
  if (n.type === "comment") return `${n.actor?.display_name || "Someone"} commented on your vibe`;
  return "New activity on your vibe";
}

export function splitByQuietHours(notifications, now = new Date()) {
  if (!isQuietHours(now)) return { visible: notifications, sleeping: [] };
  const visible = notifications.filter((n) => !isQuietHours(new Date(n.created_at)));
  return { visible, sleeping: notifications.filter((n) => isQuietHours(new Date(n.created_at))) };
}

export function canPostNow(recentTimes) {
  const hourAgo = Date.now() - 3600 * 1000;
  return recentTimes.filter((t) => new Date(t).getTime() > hourAgo).length < MAX_POSTS_PER_HOUR;
}
