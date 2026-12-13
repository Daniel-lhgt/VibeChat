import { TopBar, afterTopBar } from "../components/Layout/TopBar.js";
import { BottomNav } from "../components/Layout/BottomNav.js";
import { escapeHtml } from "../components/Post/PostCard.js";
import { userSnapshot } from "../state/user.js";
import { $themePick, setThemePick, effectiveTheme, applyTheme } from "../state/theme.js";
import { signOut } from "../lib/auth.js";
import { hasSupabase } from "../lib/supabase.js";
import { isQuietHours } from "../lib/formatters.js";
import { confirmModal } from "../components/UI/Modal.js";

export const nav = "profile";

export async function render(root) {
  const user = userSnapshot();
  const pick = $themePick.get().pick;
  const quiet = isQuietHours(new Date());

  root.innerHTML = `
  ${TopBar()}
  <main class="view">
    <h1 class="font-display text-2xl mb-5">Settings</h1>

    <section class="panel rounded-2xl p-5 mb-4">
      <h2 class="font-display text-sm font-bold tracking-widest muted mb-3">APPEARANCE</h2>
      <div class="grid grid-cols-3 gap-2" id="themePicker">
        ${[["light", "☀️ Light"], ["dark", "🌙 Dark"], ["auto", "🦉 Night Owl"]].map(([id, label]) => `
          <button class="panel rounded-xl py-3 text-sm font-semibold" data-theme-pick="${id}"
            style="${pick === id ? "border-color:var(--accent);color:var(--accent)" : ""}">${label}</button>`).join("")}
      </div>
      <p class="muted text-xs mt-3">
        ${pick === "auto"
          ? `Night Owl is on. ${quiet ? "It is deep OLED black right now — switching back after 5:00 AM." : "Switches to deep OLED black between 8:00 PM and 5:00 AM."}`
          : `Currently showing <b>${effectiveTheme(pick)}</b>. Pick Night Owl for the 8 PM – 5 AM auto-switch.`}
      </p>
    </section>

    <section class="panel rounded-2xl p-5 mb-4">
      <h2 class="font-display text-sm font-bold tracking-widest muted mb-3">WELL-BEING</h2>
      <p class="text-sm">🌙 Quiet hours are always on: <b>no notifications between 8:00 PM and 5:00 AM.</b></p>
      <p class="muted text-xs mt-1.5">${quiet ? "You are in quiet hours right now — new activity will be waiting for you in the morning." : "Likes are batched (\u201cAlex and 3 others liked your vibe\u201d) so your bell stays calm."}</p>
    </section>

    <section class="panel rounded-2xl p-5 mb-4">
      <h2 class="font-display text-sm font-bold tracking-widest muted mb-3">ACCOUNT</h2>
      <p class="text-sm mb-1"><b>${escapeHtml(user.display_name || user.username)}</b> <span class="muted">· ${escapeHtml(user.email)}</span></p>
      <p class="muted text-xs mb-4">Backend: ${hasSupabase ? "Supabase (live)" : "Demo mode (local device only)"} — add Supabase keys to <code>.env.local</code> to go live.</p>
      <button class="btn-ghost" id="signOutBtn">Sign out</button>
    </section>

    <p class="muted text-[11px] text-center pb-4">VibeChat · your people, your moments, your vibe.</p>
  </main>
  ${BottomNav(nav)}`;
  afterTopBar(root);

  root.querySelector("#themePicker").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-theme-pick]");
    if (!btn) return;
    setThemePick(btn.dataset.themePick);
    render(root);
  });

  root.querySelector("#signOutBtn").addEventListener("click", async () => {
    const ok = await confirmModal({ title: "Sign out?", body: "Your vibe will be waiting when you come back.", confirmLabel: "Sign out" });
    if (!ok) return;
    await signOut();
    const { setUser } = await import("../state/user.js");
    setUser(null);
    applyTheme();
    location.hash = "#/";
  });
}
