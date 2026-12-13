import { $feed, loadFeed } from "../state/feed.js";
import { $stories, loadStories } from "../state/stories.js";
import { TopBar, afterTopBar } from "../components/Layout/TopBar.js";
import { BottomNav } from "../components/Layout/BottomNav.js";
import { PostCard } from "../components/Post/PostCard.js";
import { StoryRing } from "../components/Story/StoryRing.js";
import { icon } from "../components/UI/Icon.js";
import { FeedSkeleton } from "../components/UI/Skeleton.js";
import { EmptyState, ErrorState } from "../components/UI/EmptyState.js";
import { userSnapshot } from "../state/user.js";
import { hasSupabase } from "../lib/supabase.js";

export const nav = "home";

export async function render(root) {
  root.innerHTML = `
  ${TopBar()}
  <main class="view">
    <section class="mb-4">
      <h1 class="font-display text-xl mb-0.5">Good ${greeting()}, ${escapeName()}</h1>
      <p class="muted text-sm">Your circle, your hours, your feed.</p>
    </section>
    <section class="flex gap-3.5 overflow-x-auto pb-3 mb-1 -mx-1 px-1" id="storyRow"></section>
    <div id="feedArea">${FeedSkeleton()}</div>
  </main>
  ${BottomNav(nav)}`;
  afterTopBar(root);

  renderStories();
  loadFeed();
  const unsub = $feed.subscribe((s) => {
    if (!root.isConnected) { unsub(); return; }
    const area = root.querySelector("#feedArea");
    if (!area) return;
    if (s.loading) { area.innerHTML = FeedSkeleton(); return; }
    if (s.error) { area.innerHTML = ErrorState({ message: s.error }); return; }
    if (!s.posts.length) {
      area.innerHTML = EmptyState({
        icon: "🌱", title: "Your feed is a blank canvas",
        body: hasSupabase ? "Follow a few people or post your first vibe to get things moving." : "Post your first vibe — the community will find you fast.",
        ctaLabel: "Post a vibe", ctaHref: "#/create"
      });
      return;
    }
    area.innerHTML = `
      <div class="flex items-center gap-3 mb-3">
        <h2 class="font-display text-sm font-bold tracking-widest muted whitespace-nowrap">YOUR FEED</h2>
        <span class="mood-chip whitespace-nowrap" style="color:var(--accent);border-color:var(--accent)">Fresh ✦</span>
        <span class="h-px flex-1" style="background:var(--edge)"></span>
      </div>
      <div class="feed-masonry">${s.posts.map((p) => PostCard(p)).join("")}</div>`;
  });
}

function greeting() {
  const h = new Date().getHours();
  if (h < 5) return "night owl";
  if (h < 12) return "morning";
  if (h < 18) return "day";
  return "evening";
}

function escapeName() {
  const name = userSnapshot().display_name || userSnapshot().username || "friend";
  return name.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

async function renderStories() {
  await loadStories();
  const unsub = $stories.subscribe((stories) => {
    const row = document.getElementById("storyRow");
    if (!row || !row.isConnected) { unsub(); return; }
    const addBtn = `
      <label class="flex flex-col items-center gap-1.5 shrink-0 cursor-pointer" id="addStoryLabel">
        <span class="story-ring seen" style="width:56px;height:56px;display:block">
          <span class="grid h-full w-full place-items-center rounded-full" style="border:2px solid var(--card);background:var(--card-2);color:var(--accent)">${icon("plus", { size: 20 })}</span>
        </span>
        <span class="text-[11px] muted">Add vibe</span>
        <input type="file" id="storyFile" accept="image/*" class="hidden" />
      </label>`;
    row.innerHTML = addBtn + stories.map((s) => StoryRing(s)).join("");
    wireAddStory(row.querySelector("#addStoryLabel"));
  });
}

function wireAddStory(label) {
  if (!label) return;
  label.addEventListener("click", (e) => {
    if (e.target.id === "storyFile") return;
    e.preventDefault();
    label.querySelector("#storyFile").click();
  });
  label.querySelector("#storyFile").addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const { db } = await import("../lib/db.js");
    const { uploadImage } = await import("../lib/storage.js");
    const { toast } = await import("../lib/toast.js");
    try {
      let url;
      if (hasSupabase) {
        const user = userSnapshot();
        url = await uploadImage("stories", `${user.id}/${Date.now()}.jpg`, file);
      } else {
        url = await fileToDataUrl(file);
      }
      await db.addStory({ image_url: url, caption: "" });
      toast("Story posted ✨");
      loadStories();
    } catch (error) {
      toast(error.message || "Could not post story.", true);
    }
  });
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
