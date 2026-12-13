import { atom, onMount } from "nanostores";
import { db } from "../lib/db.js";
import { userSnapshot } from "./user.js";

export const $chats = atom({ loading: true, conversations: [] });

export async function loadChats() {
  if (!userSnapshot().signedIn) return;
  try {
    const conversations = await db.getConversations();
    $chats.set({ loading: false, conversations });
  } catch (e) {
    $chats.set({ loading: false, conversations: [] });
  }
}

onMount($chats, () => {
  const onChange = () => loadChats();
  window.addEventListener("vibechat:db-change", onChange);
  return () => window.removeEventListener("vibechat:db-change", onChange);
});
