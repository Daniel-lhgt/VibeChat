import { atom, onMount } from "nanostores";
import { db } from "../lib/db.js";
import { userSnapshot } from "./user.js";

export const $stories = atom({ loading: true, items: [] });

export async function loadStories() {
  if (!userSnapshot().signedIn) return;
  try {
    const items = await db.getStories();
    $stories.set({ loading: false, items });
  } catch (e) {
    $stories.set({ loading: false, items: [] });
  }
}

onMount($stories, () => {
  const onChange = () => loadStories();
  window.addEventListener("vibechat:db-change", onChange);
  return () => window.removeEventListener("vibechat:db-change", onChange);
});
