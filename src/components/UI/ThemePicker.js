import { openModal, closeModal } from "./Modal.js";
import { icon } from "./Icon.js";
import { THEMES } from "../../lib/constants.js";
import { $themePick, setThemePick, effectiveTheme } from "../../state/theme.js";

export function openThemePicker() {
  const pick = $themePick.get().pick;
  const card = openModal(`
    <div class="flex items-center justify-between mb-4">
      <h2 class="font-display text-xl">Theme</h2>
      <button id="themeClose" class="muted p-1" aria-label="Close">${icon("x", { size: 20 })}</button>
    </div>
    <div class="grid grid-cols-2 gap-2">
      ${THEMES.map((t) => `
        <button class="theme-option panel rounded-xl p-3 text-left" data-theme-pick="${t.id}" style="${pick === t.id ? "border-color:var(--accent)" : ""}">
          <span class="theme-swatch" style="background:linear-gradient(135deg, ${t.swatch[0]}, ${t.swatch[1]})"></span>
          <span class="flex items-center justify-between gap-2 text-sm font-semibold">
            ${t.label}
            <span data-check style="color:var(--accent)" ${pick === t.id ? "" : "hidden"}>${icon("check", { size: 16 })}</span>
          </span>
        </button>`).join("")}
    </div>
    <label class="flex items-center gap-3 mt-4 text-sm font-semibold cursor-pointer">
      <input type="checkbox" id="themeAuto" ${pick === "auto" ? "checked" : ""} />
      Night Owl auto (8 PM – 5 AM)
    </label>
    <p class="muted text-xs mt-2">Auto switches to deep OLED black at night. Currently showing <b>${effectiveTheme(pick)}</b>.</p>
  `);

  function sync(newPick) {
    card.querySelectorAll("[data-theme-pick]").forEach((btn) => {
      const active = btn.dataset.themePick === newPick;
      btn.style.borderColor = active ? "var(--accent)" : "";
      const check = btn.querySelector("[data-check]");
      if (check) check.hidden = !active;
    });
    card.querySelector("#themeAuto").checked = newPick === "auto";
    const note = card.querySelector(".muted.text-xs");
    if (note) note.innerHTML = `Auto switches to deep OLED black at night. Currently showing <b>${effectiveTheme(newPick)}</b>.`;
  }

  card.addEventListener("click", (e) => {
    const opt = e.target.closest("[data-theme-pick]");
    if (!opt) return;
    setThemePick(opt.dataset.themePick);
    sync(opt.dataset.themePick);
  });
  card.querySelector("#themeAuto").addEventListener("change", (e) => {
    const next = e.target.checked ? "auto" : "dark";
    setThemePick(next);
    sync(next);
  });
  card.querySelector("#themeClose").addEventListener("click", closeModal);
}
