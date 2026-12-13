import "./style.css";
import { route } from "./router.js";
import { getSession } from "./lib/auth.js";
import { setUser, userSnapshot } from "./state/user.js";
import { applyTheme } from "./state/theme.js";
import { loadNotifications } from "./state/notifications.js";
import { loadChats } from "./state/chats.js";
import { subscribeToNotifications } from "./lib/realtime.js";
import { db } from "./lib/db.js";
import { toast } from "./lib/toast.js";
import { compact } from "./lib/formatters.js";
import { closeModal, openModal } from "./components/UI/Modal.js";
import { icon } from "./components/UI/Icon.js";
import { openStoryPlayer } from "./components/Story/StoryPlayer.js";
import { isQuietHours } from "./lib/formatters.js";
import { $feed, toggleLike as feedToggleLike } from "./state/feed.js";

const app = document.getElementById("app");

async function boot() {
  applyTheme();
  const { user } = await getSession();
  setUser(user);
  if (user) {
    loadNotifications();
    loadChats();
    subscribeToNotifications((n) => {
      if (isQuietHours()) return;
      if (n?.type === "like") toast("Someone vibes with your post 🔥");
    });
  }
  await route(app, userSnapshot());
}

window.addEventListener("hashchange", async () => {
  closeModal();
  await route(app, userSnapshot());
  if (userSnapshot().signedIn) {
    loadNotifications();
    loadChats();
  }
});

window.addEventListener("online", () => { document.getElementById("offline-banner").hidden = true; });
window.addEventListener("offline", () => { document.getElementById("offline-banner").hidden = false; });

document.addEventListener("click", async (e) => {
  const like = e.target.closest('[data-action="like"]');
  if (like) {
    e.preventDefault();
    const postId = like.dataset.id;
    await feedToggleLike(postId);
    const card = like.closest('[data-post="' + postId + '"]');
    if (card) syncLikeButtons(card, postId);
    return;
  }

  const share = e.target.closest('[data-action="share"]');
  if (share) {
    e.preventDefault();
    const url = location.origin + location.pathname + "#/post/" + share.dataset.id;
    if (navigator.share) {
      navigator.share({ title: "VibeChat", text: "Catch this vibe on VibeChat", url }).catch(() => {});
    } else {
      try { await navigator.clipboard.writeText(url); toast("Link copied to clipboard ✨"); }
      catch { toast(url); }
    }
    return;
  }

  const menu = e.target.closest('[data-action="post-menu"]');
  if (menu) {
    e.preventDefault();
    openPostMenu(menu.dataset.id, menu.dataset.user);
    return;
  }

  const theme = e.target.closest('[data-action="theme-picker"]');
  if (theme) {
    e.preventDefault();
    const { openThemePicker } = await import("./components/UI/ThemePicker.js");
    openThemePicker();
    return;
  }

  const story = e.target.closest('[data-action="open-story"]');
  if (story) {
    e.preventDefault();
    const stories = await db.getStories().catch(() => []);
    const index = stories.findIndex((s) => s.id === story.dataset.id);
    if (index >= 0) openStoryPlayer(stories, index);
    return;
  }
});

function syncLikeButtons(card, postId) {
  const post = $feed.get().posts.find((p) => p.id === postId);
  if (!post) return;
  card.querySelectorAll('[data-action="like"]').forEach((btn) => {
    btn.classList.toggle("liked", post.liked);
    btn.innerHTML = `${icon("heart", { size: 17, filled: !!post.liked })}<span>${compact(post.likes)}</span>`;
  });
}

function openPostMenu(postId, userId) {
  const me = userSnapshot();
  const isOwn = userId && userId === me.id;
  const card = openModal(
    '<div class="flex flex-col gap-2">' +
    (postId ? `<button class="btn-ghost text-left inline-flex items-center gap-2" data-menu="share">${icon("share-2", { size: 16 })} Share vibe</button>` : "") +
    (!isOwn ? `<button class="btn-ghost text-left inline-flex items-center gap-2" data-menu="report" style="color:#ef4444">${icon("flag", { size: 16 })} Report</button>` : "") +
    (!isOwn && userId ? `<button class="btn-ghost text-left inline-flex items-center gap-2" data-menu="block" style="color:#ef4444">${icon("ban", { size: 16 })} Block user</button>` : "") +
    (isOwn && postId ? `<button class="btn-ghost text-left inline-flex items-center gap-2" data-menu="delete" style="color:#ef4444">${icon("trash", { size: 16 })} Delete vibe</button>` : "") +
    '<button class="btn-ghost" data-menu="cancel">Cancel</button></div>'
  );
  card.addEventListener("click", async (e) => {
    const action = e.target.closest("[data-menu]")?.dataset.menu;
    if (!action) return;
    closeModal();
    if (action === "cancel") return;
    if (action === "share") {
      const url = location.origin + location.pathname + "#/post/" + postId;
      try { await navigator.clipboard.writeText(url); toast("Link copied ✨"); } catch { toast(url); }
    }
    if (action === "report") {
      const reason = prompt("What is wrong with this? (brief description)") || "inappropriate";
      try { await db.report({ target_post_id: postId || null, target_user_id: userId || null, reason }); toast("Report sent. Thank you for keeping VibeChat kind 🙏"); }
      catch { toast("Could not send report.", true); }
    }
    if (action === "block") {
      try { await db.block(userId); toast("User blocked. Their vibes will not reach you anymore."); location.hash = "#/home"; }
      catch { toast("Could not block user.", true); }
    }
    if (action === "delete") {
      toast("Deletion is available via the admin panel in Supabase mode.");
    }
  });
}

boot();
