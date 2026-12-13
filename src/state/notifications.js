import { atom, onMount } from "nanostores";
import { db } from "../lib/db.js";
import { batchLikes, splitByQuietHours } from "../lib/notifications.js";
import { userSnapshot } from "./user.js";

export const $notifications = atom({ loading: true, items: [], sleepingCount: 0, unread: 0 });

export async function loadNotifications() {
  if (!userSnapshot().signedIn) return;
  try {
    const raw = await db.getNotifications();
    const { visible, sleeping } = splitByQuietHours(raw);
    const items = batchLikes(visible);
    const unread = visible.filter((n) => !n.read).length;
    $notifications.set({ loading: false, items, sleepingCount: sleeping.length, unread });
  } catch (e) {
    $notifications.set({ loading: false, items: [], sleepingCount: 0, unread: 0 });
  }
}

export async function markRead() {
  await db.markNotificationsRead();
  const s = $notifications.get();
  $notifications.set({ ...s, unread: 0, items: s.items.map((n) => ({ ...n, read: true })) });
}

onMount($notifications, () => {
  const onChange = () => loadNotifications();
  window.addEventListener("vibechat:db-change", onChange);
  return () => window.removeEventListener("vibechat:db-change", onChange);
});
