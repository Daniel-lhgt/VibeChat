import { STORY_MAX_SECONDS } from "../../lib/constants.js";

export function openStoryPlayer(stories, startIndex = 0) {
  let index = startIndex;
  let paused = false;
  let start = null;
  let raf = null;
  let progress = 0;

  const root = document.getElementById("modal-root");
  root.innerHTML = `
  <div class="modal-backdrop" id="storyBackdrop" style="padding:0;background:#000">
    <div class="relative h-full w-full max-w-md mx-auto overflow-hidden select-none" id="storyStage">
      <div class="absolute top-3 left-3 right-3 z-10 flex gap-1" id="storyBars"></div>
      <div class="absolute top-6 left-4 right-4 z-10 flex items-center gap-2 mt-2">
        <img id="storyAvatar" class="h-8 w-8 rounded-full object-cover" alt="" />
        <span id="storyUser" class="text-white text-sm font-semibold"></span>
        <span class="text-white/60 text-xs" id="storyCaption"></span>
        <button class="ml-auto text-white text-xl" id="storyClose" aria-label="Close">×</button>
      </div>
      <img id="storyImage" class="h-full w-full object-contain" alt="Story" />
      <div class="absolute inset-y-0 left-0 w-1/3 z-10" id="storyPrev"></div>
      <div class="absolute inset-y-0 right-0 w-2/3 z-10" id="storyNext"></div>
    </div>
  </div>`;

  const img = root.querySelector("#storyImage");
  const bars = root.querySelector("#storyBars");
  const avatar = root.querySelector("#storyAvatar");
  const user = root.querySelector("#storyUser");
  const caption = root.querySelector("#storyCaption");

  function renderBars() {
    bars.innerHTML = stories.map((_, i) => `
      <div class="story-progress"><div style="width:${i < index ? 100 : i === index ? progress : 0}%"></div></div>`).join("");
  }

  function show() {
    const story = stories[index];
    if (!story) return close();
    img.src = story.image_url;
    avatar.src = story.author?.avatar_url || "https://i.pravatar.cc/64";
    user.textContent = story.author?.display_name || story.author?.username || "VibeChat";
    caption.textContent = story.caption || "";
    progress = 0;
    start = performance.now();
    renderBars();
    tick();
  }

  function tick(now = performance.now()) {
    if (!stories[index]) return;
    if (!paused && start !== null) {
      progress = Math.min(100, progress + ((now - start) / (STORY_MAX_SECONDS * 1000)) * 100 * 60);
      start = now;
      renderBars();
      if (progress >= 100) {
        index += 1;
        if (index >= stories.length) return close();
        return show();
      }
    }
    raf = requestAnimationFrame(tick);
  }

  function close() {
    cancelAnimationFrame(raf);
    root.innerHTML = "";
  }

  root.querySelector("#storyClose").onclick = close;
  root.querySelector("#storyBackdrop").addEventListener("click", (e) => { if (e.target.id === "storyBackdrop") close(); });
  root.querySelector("#storyPrev").addEventListener("click", () => { index = Math.max(0, index - 1); show(); });
  root.querySelector("#storyNext").addEventListener("click", () => {
    index += 1;
    if (index >= stories.length) return close();
    show();
  });
  const stage = root.querySelector("#storyStage");
  stage.addEventListener("pointerdown", () => { paused = true; start = null; });
  stage.addEventListener("pointerup", () => { paused = false; start = performance.now(); });
  stage.addEventListener("pointerleave", () => { paused = false; start = performance.now(); });

  show();
}
