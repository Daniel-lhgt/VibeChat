import { db } from "../lib/db.js";
import { TopBar, afterTopBar } from "../components/Layout/TopBar.js";
import { BottomNav } from "../components/Layout/BottomNav.js";
import { PostCard, escapeHtml } from "../components/Post/PostCard.js";
import { EmptyState } from "../components/UI/EmptyState.js";
import { MOODS } from "../lib/constants.js";
import { compact } from "../lib/formatters.js";
import { toast } from "../lib/toast.js";

export const nav = "explore";

export async function render(root, params) {
  const q = params.get("q") || "";
  root.innerHTML = `
  ${TopBar()}
  <main class="view">
    <h1 class="font-display text-2xl mb-4">Explore</h1>
    <form id="exploreSearch" class="mb-5">
      <input class="input" name="q" value="${escapeHtml(q)}" placeholder="Search vibes & people…" autocomplete="off" />
    </form>
    <div id="exploreArea"><p class="muted text-sm text-center py-8">Loading the vibe radar…</p></div>
  </main>
  ${BottomNav(nav)}`;
  afterTopBar(root);

  const form = root.querySelector("#exploreSearch");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const value = form.q.value.trim();
    location.hash = value ? `#/explore?q=${encodeURIComponent(value)}` : "#/explore";
  });

  const area = root.querySelector("#exploreArea");
  if (!q) return renderTrending(area);
  renderSearch(area, q);
}

function UserRow(user) {
  return `
  <div class="panel rounded-xl px-4 py-3 flex items-center gap-3 mb-2" data-user-row="${user.id}">
    <a href="#/profile/${user.id}" class="h-10 w-10 overflow-hidden rounded-full shrink-0" style="border:1px solid var(--edge)">
      <img src="${user.avatar_url || "https://i.pravatar.cc/80"}" alt="" class="h-full w-full object-cover" />
    </a>
    <div class="min-w-0 flex-1">
      <a href="#/profile/${user.id}" class="block truncate text-sm font-semibold no-underline" style="color:var(--text)">${escapeHtml(user.display_name || user.username)}</a>
      <div class="muted text-xs truncate">${escapeHtml(user.bio || "@" + (user.username || ""))}</div>
    </div>
    <button class="btn-ghost !px-3.5 !py-1.5 text-xs" data-action="follow" data-id="${user.id}">${user.is_following || user.following ? "Following ✓" : "Follow"}</button>
  </div>`;
}

function wireFollowButtons(area) {
  area.querySelectorAll('[data-action="follow"]').forEach((btn) => {
    btn.addEventListener("click", async () => {
      try {
        const result = await db.toggleFollow(btn.dataset.id);
        btn.textContent = result.following ? "Following ✓" : "Follow";
        toast(result.following ? "Following — their vibes are in your feed" : "Unfollowed");
      } catch (e) {
        toast("Could not update follow.", true);
      }
    });
  });
}

async function renderTrending(area) {
  const feed = await db.getFeed().catch(() => []);
  if (!feed.length) {
    area.innerHTML = EmptyState({ icon: "🔍", title: "Nothing to explore yet", body: "Once there are vibes in the universe, trending moods will show up here." });
    return;
  }
  const counts = {};
  feed.forEach((p) => { counts[p.mood] = (counts[p.mood] || 0) + 1; });
  const trending = MOODS.map((m) => ({ ...m, count: counts[m.id] || 0 })).sort((a, b) => b.count - a.count);
  const suggestions = await db.search("a").catch(() => ({ users: [] }));
  area.innerHTML = `
  <h2 class="font-display text-sm font-bold tracking-widest muted mb-3">TRENDING MOODS</h2>
  <div class="grid grid-cols-5 gap-2 mb-6">
    ${trending.map((t) => `
      <a class="panel rounded-xl py-3 text-center no-underline" style="color:var(--text)" href="#/explore?q=${encodeURIComponent(t.label)}">
        <div class="text-xl">${t.emoji}</div><div class="text-[11px] font-semibold mt-0.5">${t.label}</div><div class="text-[10px] muted">${compact(t.count)}</div>
      </a>`).join("")}
  </div>
  <h2 class="font-display text-sm font-bold tracking-widest muted mb-3">PEOPLE TO VIBE WITH</h2>
  ${suggestions.users.slice(0, 6).map(UserRow).join("")}`;
  wireFollowButtons(area);
}

async function renderSearch(area, q) {
  const { users, posts } = await db.search(q).catch(() => ({ users: [], posts: [] }));
  if (!users.length && !posts.length) {
    area.innerHTML = EmptyState({ icon: "🕵️", title: `No results for "${escapeHtml(q)}"`, body: "Try another word, a mood, or a username." });
    return;
  }
  area.innerHTML = `
  ${users.length ? `<h2 class="font-display text-sm font-bold tracking-widest muted mb-3">PEOPLE</h2>${users.map(UserRow).join("")}` : ""}
  ${posts.length ? `<h2 class="font-display text-sm font-bold tracking-widest muted mb-3 mt-5">VIBES</h2>${posts.map((p) => PostCard(p)).join("")}` : ""}`;
  wireFollowButtons(area);
}
