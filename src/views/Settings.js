import { TopBar, afterTopBar } from "../components/Layout/TopBar.js";
import { BottomNav } from "../components/Layout/BottomNav.js";
import { icon } from "../components/UI/Icon.js";
import { escapeHtml } from "../components/Post/PostCard.js";
import { userSnapshot } from "../state/user.js";
import { $themePick, setThemePick, effectiveTheme, applyTheme } from "../state/theme.js";
import { THEMES } from "../lib/constants.js";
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
      <h2 class="font-display text-sm font-bold tracking-widest muted mb-3 flex items-center gap-2">${icon("palette", { size: 14 })} APPEARANCE</h2>
      <div class="grid grid-cols-2 gap-2" id="themePicker">
        ${THEMES.map((t) => `
          <button class="panel theme-option rounded-xl p-3 text-left" data-theme-pick="${t.id}" style="${pick === t.id ? "border-color:var(--accent)" : ""}">
            <span class="theme-swatch" style="background:linear-gradient(135deg, ${t.swatch[0]}, ${t.swatch[1]})"></span>
            <span class="flex items-center justify-between gap-2 text-sm font-semibold">${t.label}
              <span style="color:var(--accent)">${pick === t.id ? icon("check", { size: 16 }) : ""}</span>
            </span>
          </button>`).join("")}
      </div>
      <label class="flex items-center gap-3 mt-4 text-sm font-semibold cursor-pointer">
        <input type="checkbox" id="autoTheme" ${pick === "auto" ? "checked" : ""} />
        Night Owl auto — deep black 8 PM – 5 AM
      </label>
      <p class="muted text-xs mt-3">
        ${pick === "auto"
          ? `Night Owl is on. ${quiet ? "It is deep OLED black right now — switching back after 5:00 AM." : "Switches to deep OLED black between 8:00 PM and 5:00 AM."}`
          : `Currently showing <b>${effectiveTheme(pick)}</b>. Tick Night Owl auto for the 8 PM – 5 AM switch.`}
      </p>
    </section>

    <section class="panel rounded-2xl p-5 mb-4">
      <h2 class="font-display text-sm font-bold tracking-widest muted mb-3 flex items-center gap-2">${icon("moon", { size: 14 })} WELL-BEING</h2>
      <p class="text-sm">🌙 Quiet hours are always on: <b>no notifications between 8:00 PM and 5:00 AM.</b></p>
      <p class="muted text-xs mt-1.5">${quiet ? "You are in quiet hours right now — new activity will be waiting for you in the morning." : "Likes are batched (“Alex and 3 others liked your vibe”) so your bell stays calm."}</p>
    </section>

    <section class="panel rounded-2xl p-5 mb-4">
      <h2 class="font-display text-sm font-bold tracking-widest muted mb-3 flex items-center gap-2">${icon("settings", { size: 14 })} ACCOUNT</h2>
      <p class="text-sm mb-1"><b>${escapeHtml(user.display_name || user.username)}</b> <span class="muted">· ${escapeHtml(user.email)}</span></p>
      <p class="muted text-xs mb-4">Backend: ${hasSupabase ? "Supabase (live)" : "Demo mode (local device only)"} — add Supabase keys to <code>.env.local</code> to go live.</p>
      <button class="btn-ghost inline-flex items-center gap-2" id="signOutBtn">${icon("logout", { size: 16 })} Sign out</button>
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

  root.querySelector("#autoTheme").addEventListener("change", (e) => {
    setThemePick(e.target.checked ? "auto" : "dark");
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
