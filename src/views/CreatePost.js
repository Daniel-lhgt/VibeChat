import { TopBar, afterTopBar } from "../components/Layout/TopBar.js";
import { BottomNav } from "../components/Layout/BottomNav.js";
import { MoodSelector } from "../components/Post/MoodTag.js";
import { validatePost, checkRateLimit } from "../lib/validation.js";
import { MAX_POST_CHARS, MAX_POSTS_PER_HOUR } from "../lib/constants.js";
import { toast } from "../lib/toast.js";
import { db } from "../lib/db.js";
import { hasSupabase } from "../lib/supabase.js";
import { uploadImage } from "../lib/storage.js";
import { userSnapshot } from "../state/user.js";

export const nav = "create";

export async function render(root) {
  const user = userSnapshot();
  let mood = "fire";
  let imageDataUrl = null;
  const recent = await db.myRecentPostTimes().catch(() => []);
  const remaining = Math.max(0, MAX_POSTS_PER_HOUR - recent.filter((t) => Date.now() - new Date(t).getTime() < 3600_000).length);

  root.innerHTML = `
  ${TopBar()}
  <main class="view">
    <h1 class="font-display text-2xl mb-1">What's your vibe?</h1>
    <p class="muted text-sm mb-5">${remaining} of ${MAX_POSTS_PER_HOUR} hourly vibes left · mood required · ${MAX_POST_CHARS} characters</p>
    <form id="composer" class="flex flex-col gap-4" novalidate>
      <textarea class="input min-h-[140px] resize-none" id="postText" maxlength="${MAX_POST_CHARS}" placeholder="Speak your vibe… (280 characters max)"></textarea>
      <div class="flex justify-between text-xs muted"><span id="charCount">0</span><span>${MAX_POST_CHARS} max</span></div>
      <div>
        <p class="text-xs font-bold tracking-widest muted mb-2">MOOD TAG — REQUIRED</p>
        ${MoodSelector(mood)}
      </div>
      <div>
        <p class="text-xs font-bold tracking-widest muted mb-2">IMAGE (OPTIONAL)</p>
        <label class="panel rounded-xl px-4 py-3 flex items-center gap-3 cursor-pointer text-sm font-semibold">
          <span class="text-lg">🖼️</span><span id="imageLabel">Add an image</span>
          <input type="file" id="postImage" accept="image/*" class="hidden" />
        </label>
        <img id="imagePreview" class="hidden mt-3 rounded-xl w-full object-cover max-h-72" alt="Preview" />
      </div>
      <button class="btn-primary" type="submit" id="postBtn">Share your vibe ↗</button>
    </form>
  </main>
  ${BottomNav(nav)}`;
  afterTopBar(root);

  const text = root.querySelector("#postText");
  const counter = root.querySelector("#charCount");
  text.addEventListener("input", () => { counter.textContent = text.value.length; });

  root.querySelector("#moodSelector").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-mood]");
    if (!btn) return;
    mood = btn.dataset.mood;
    root.querySelectorAll("[data-mood]").forEach((b) => {
      const selected = b === btn;
      b.classList.toggle("selected", selected);
      b.setAttribute("aria-pressed", String(selected));
    });
  });

  const fileInput = root.querySelector("#postImage");
  const preview = root.querySelector("#imagePreview");
  fileInput.addEventListener("change", () => {
    const file = fileInput.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      imageDataUrl = reader.result;
      preview.src = imageDataUrl;
      preview.classList.remove("hidden");
      root.querySelector("#imageLabel").textContent = "Image ready — tap to change";
    };
    reader.readAsDataURL(file);
  });

  root.querySelector("#composer").addEventListener("submit", async (e) => {
    e.preventDefault();
    const err = validatePost(text.value) || checkRateLimit(await db.myRecentPostTimes().catch(() => recent));
    if (err) return toast(err, true);
    const btn = root.querySelector("#postBtn");
    btn.disabled = true;
    btn.textContent = "Sharing…";
    try {
      let image_url = null;
      if (fileInput.files?.[0]) {
        if (hasSupabase) {
          image_url = await uploadImage("posts", `${user.id}/${Date.now()}.jpg`, fileInput.files[0]);
        } else {
          image_url = imageDataUrl;
        }
      }
      await db.createPost({ content: text.value, mood, image_url });
      toast("Your vibe is live ✨");
      location.hash = "#/home";
    } catch (error) {
      toast(error.message || "Could not share your vibe.", true);
      btn.disabled = false;
      btn.textContent = "Share your vibe ↗";
    }
  });
}
