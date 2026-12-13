import { atom, onMount } from "nanostores";
import { db } from "../lib/db.js";
import { userSnapshot } from "./user.js";

export const $feed = atom({ loading: true, posts: [], error: "" });

export async function loadFeed() {
  $feed.set({ loading: true, posts: $feed.get().posts, error: "" });
  try {
    const posts = await db.getFeed();
    $feed.set({ loading: false, posts, error: "" });
  } catch (e) {
    $feed.set({ loading: false, posts: [], error: e.message || "Could not load your feed." });
  }
}

export async function toggleLike(postId) {
  const { posts } = $feed.get();
  const target = posts.find((p) => p.id === postId);
  if (!target) return;
  const optimistic = posts.map((p) => p.id === postId ? { ...p, liked: !p.liked, likes: p.likes + (p.liked ? -1 : 1) } : p);
  $feed.set({ ...$feed.get(), posts: optimistic });
  try {
    const result = await db.toggleLike(postId);
    $feed.set({ ...$feed.get(), posts: $feed.get().posts.map((p) => p.id === postId ? { ...p, liked: result.liked, likes: result.likes } : p) });
  } catch (e) {
    $feed.set({ ...$feed.get(), posts });
  }
}

export function updatePostInStore(postId, patch) {
  $feed.set({ ...$feed.get(), posts: $feed.get().posts.map((p) => p.id === postId ? { ...p, ...patch } : p) });
}

onMount($feed, () => {
  const onChange = () => { if (userSnapshot().signedIn) loadFeed(); };
  window.addEventListener("vibechat:db-change", onChange);
  return () => window.removeEventListener("vibechat:db-change", onChange);
});
