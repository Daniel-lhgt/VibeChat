import { userSnapshot } from "../../state/user.js";
import { $notifications } from "../../state/notifications.js";
import { icon } from "../UI/Icon.js";

export function TopBar() {
  const user = userSnapshot();
  const { unread } = $notifications.get();
  return `
  <header class="top-header glass">
    <a href="#/home" class="flex items-center gap-2 no-underline" style="color:var(--text)">
      <span class="grid h-8 w-8 place-items-center rounded-xl text-white" style="background:linear-gradient(135deg,var(--accent),var(--accent-2))">${icon("zap", { size: 16 })}</span>
      <strong class="font-display text-lg">Vibe<span style="color:var(--accent)">Chat</span></strong>
    </a>
    <form id="topSearch" class="ml-auto hidden sm:block relative">
      <span class="absolute left-3 top-1/2 -translate-y-1/2 muted pointer-events-none">${icon("search", { size: 15 })}</span>
      <input class="input !py-2 !pl-9 !w-56" name="q" placeholder="Search vibes & people" autocomplete="off" />
    </form>
    <div class="ml-auto sm:ml-3 flex items-center gap-2">
      <button class="grid h-9 w-9 place-items-center rounded-full" data-action="theme-picker" aria-label="Change theme" style="border:1px solid var(--edge);color:var(--text)">${icon("palette", { size: 18 })}</button>
      <a href="#/notifications" class="relative grid h-9 w-9 place-items-center rounded-full" aria-label="Notifications" style="border:1px solid var(--edge);color:var(--text)">
        ${icon("bell", { size: 18 })}
        ${unread ? `<span class="absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full px-1 text-[10px] font-bold text-white" style="background:var(--accent-2)">${unread}</span>` : ""}
      </a>
      <a href="#/settings" aria-label="Settings" class="h-9 w-9 overflow-hidden rounded-full" style="border:1px solid var(--edge)">
        <img src="${user.avatar_url || "https://i.pravatar.cc/80"}" alt="" class="h-full w-full object-cover" />
      </a>
    </div>
  </header>`;
}

export function afterTopBar(root) {
  const form = root.querySelector("#topSearch");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const q = form.q.value.trim();
      location.hash = q ? `#/explore?q=${encodeURIComponent(q)}` : "#/explore";
    });
  }
}
