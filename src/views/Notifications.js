import { $notifications, loadNotifications, markRead } from "../state/notifications.js";
import { TopBar, afterTopBar } from "../components/Layout/TopBar.js";
import { BottomNav } from "../components/Layout/BottomNav.js";
import { EmptyState } from "../components/UI/EmptyState.js";
import { batchText } from "../lib/notifications.js";
import { timeAgo, truncate } from "../lib/formatters.js";
import { escapeHtml } from "../components/Post/PostCard.js";

export const nav = "home";

export async function render(root) {
  root.innerHTML = `
  ${TopBar()}
  <main class="view">
    <h1 class="font-display text-2xl mb-1">Notifications</h1>
    <p class="muted text-sm mb-5">Batched, calm, and silent between 8 PM and 5 AM.</p>
    <div id="notifArea"><p class="muted text-sm text-center py-8">Checking the vibe wire…</p></div>
  </main>
  ${BottomNav(nav)}`;
  afterTopBar(root);
  await loadNotifications();
  markRead().catch(() => {});

  const unsub = $notifications.subscribe((s) => {
    if (!root.isConnected) { unsub(); return; }
    const area = root.querySelector("#notifArea");
    if (!area) return;
    if (s.loading) return;
    if (!s.items.length && !s.sleepingCount) {
      area.innerHTML = EmptyState({ icon: "🔔", title: "All caught up", body: "When people vibe with your posts, it lands here — batched and calm." });
      return;
    }
    area.innerHTML = `
      ${s.sleepingCount ? `<div class="panel rounded-xl px-4 py-3.5 mb-3 text-sm">🌙 <b>${s.sleepingCount}</b> notification${s.sleepingCount > 1 ? "s" : ""} arrived during quiet hours. They will surface after 5:00 AM — sleep well.</div>` : ""}
      ${s.items.length ? s.items.map((n) => `
        <a href="${n.post?.id ? `#/post/${n.post.id}` : "#/home"}" class="panel rounded-xl px-4 py-3.5 flex items-center gap-3 mb-2 no-underline" style="color:var(--text)">
          <span class="h-9 w-9 overflow-hidden rounded-full shrink-0" style="border:1px solid var(--edge)">
            <img src="${n.actor?.avatar_url || n.actors?.[0]?.avatar_url || "https://i.pravatar.cc/72"}" alt="" class="h-full w-full object-cover" />
          </span>
          <span class="min-w-0 flex-1">
            <span class="block text-sm font-semibold truncate">${escapeHtml(batchText(n))}</span>
            ${n.post?.content ? `<span class="block muted text-xs truncate">${escapeHtml(truncate(n.post.content, 64))}</span>` : ""}
          </span>
          <span class="muted text-[11px] shrink-0">${timeAgo(n.created_at)}</span>
        </a>`).join("") : ""}`;
  });
}
