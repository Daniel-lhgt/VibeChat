import { persistentMap } from "@nanostores/persistent";
import { atom } from "nanostores";

export const $themePick = persistentMap("theme:", { pick: "dark" });

const $applied = atom("dark");

export function effectiveTheme(pick, date = new Date()) {
  if (pick === "light") return "light";
  if (pick === "night") return "night";
  const hour = date.getHours();
  return (hour >= 20 || hour < 5) ? "night" : "dark";
}

export function applyTheme() {
  const theme = effectiveTheme($themePick.get().pick);
  $applied.set(theme);
  document.documentElement.dataset.theme = theme;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", theme === "light" ? "#f6f5fb" : theme === "night" ? "#000000" : "#0b0b12");
  return theme;
}

export function setThemePick(pick) {
  $themePick.set({ pick });
  applyTheme();
}

export function currentTheme() {
  return $applied.get();
}

setInterval(applyTheme, 60 * 1000);
