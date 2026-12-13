import { persistentMap } from "@nanostores/persistent";
import { atom } from "nanostores";
import { THEMES } from "../lib/constants.js";

export const $themePick = persistentMap("theme:", { pick: "dark" });

const $applied = atom("dark");

const THEME_IDS = THEMES.map((t) => t.id);
const META_COLORS = {
  light: "#f6f5fb",
  dark: "#0b0b12",
  night: "#000000",
  cyberpunk: "#08020f",
  sunset: "#160c08",
  ocean: "#04121c"
};

export function effectiveTheme(pick, date = new Date()) {
  if (pick === "auto") {
    const hour = date.getHours();
    return (hour >= 20 || hour < 5) ? "night" : "dark";
  }
  return THEME_IDS.includes(pick) ? pick : "dark";
}

export function applyTheme() {
  const theme = effectiveTheme($themePick.get().pick);
  $applied.set(theme);
  document.documentElement.dataset.theme = theme;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", META_COLORS[theme] || "#0b0b12");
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
