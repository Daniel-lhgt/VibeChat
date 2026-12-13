import { $chats, loadChats } from "../state/chats.js";
import { TopBar, afterTopBar } from "../components/Layout/TopBar.js";
import { BottomNav } from "../components/Layout/BottomNav.js";
import { EmptyState } from "../components/UI/EmptyState.js";
import { escapeHtml } from "../components/Post/PostCard.js";
import { timeAgo, truncate } from "../lib/formatters.js";

export const nav = "chats";

export async function render(root) {
  root.innerHTML = `
  ${TopBar()}
  <main class="view">
    <h1 class="font-display text-2xl mb-1">Chats</h1>
    <p class="muted text-sm mb-5">One-on-one conversations. Real time, zero noise.</p>
    <div id="chatList"><p class="muted text-sm text-center py-8">Opening your inbox…</p></div>
  </main>
  ${BottomNav(nav)}`;
  afterTopBar(root);
  loadChats();

  const unsub = $chats.subscribe((s) => {
    if (!root.isConnected) { unsub(); return; }
    const list = root.querySelector("#chatList");
    if (!list) return;
    if (s.loading) return;
    if (!s.conversations.length) {
      list.innerHTML = EmptyState({
        icon: "💬", title: "No chats yet",
        body: "Open someone's profile and hit Message to start your first conversation.",
        ctaLabel: "Find people", ctaHref: "#/explore"
      });
      return;
    }
    list.innerHTML = s.conversations.map((c) => `
      <a href="#/chat/${c.id}" class="panel rounded-xl px-4 py-3.5 flex items-center gap-3 mb-2 no-underline" style="color:var(--text)">
        <span class="h-11 w-11 overflow-hidden rounded-full shrink-0" style="border:1px solid var(--edge)">
          <img src="${c.other?.avatar_url || "https://i.pravatar.cc/88"}" alt="" class="h-full w-full object-cover" />
        </span>
        <span class="min-w-0 flex-1">
          <span class="flex items-center gap-2"><strong class="text-sm truncate">${escapeHtml(c.other?.display_name || c.other?.username || "Someone")}</strong>
          <span class="muted text-[11px] ml-auto">${c.last ? timeAgo(c.last.created_at) : ""}</span></span>
          <span class="block muted text-xs truncate">${c.last ? escapeHtml(truncate(c.last.content, 60)) : "Say hi 👋"}</span>
        </span>
      </a>`).join("");
  });
}
