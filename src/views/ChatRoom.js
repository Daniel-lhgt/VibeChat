import { db } from "../lib/db.js";
import { subscribeToMessages } from "../lib/realtime.js";
import { escapeHtml } from "../components/Post/PostCard.js";
import { icon } from "../components/UI/Icon.js";
import { timeAgo } from "../lib/formatters.js";
import { toast } from "../lib/toast.js";

export const nav = "chats";

export async function render(root, params) {
  const conversationId = params.get("id");
  const conversations = await db.getConversations().catch(() => []);
  const meta = conversations.find((c) => c.id === conversationId);
  const other = meta?.other || { display_name: "Conversation", username: "", avatar_url: "" };

  root.innerHTML = `
  <header class="top-header glass">
    <a href="#/chats" class="grid h-9 w-9 place-items-center rounded-full no-underline" aria-label="Back" style="border:1px solid var(--edge);color:var(--text)">${icon("chevron-left", { size: 18 })}</a>
    <img src="${other.avatar_url || "https://i.pravatar.cc/80"}" alt="" class="h-9 w-9 rounded-full object-cover" style="border:1px solid var(--edge)" />
    <div class="min-w-0">
      <strong class="block text-sm truncate">${escapeHtml(other.display_name || other.username || "Chat")}</strong>
      <small class="muted text-xs">@${escapeHtml(other.username || "")}</small>
    </div>
    <a href="#/profile/${other.id || ""}" class="ml-auto btn-ghost !px-3 !py-1.5 text-xs">Profile</a>
  </header>
  <main class="view !pb-24">
    <div id="messageList" class="flex flex-col gap-2 py-4"></div>
  </main>
  <form id="sendForm" class="fixed bottom-0 left-0 right-0 z-40 px-4 pb-5 pt-3" style="background:transparent">
    <div class="max-w-[640px] mx-auto flex gap-2">
      <input class="input" id="messageInput" placeholder="Message…" autocomplete="off" />
      <button class="btn-primary !px-4" type="submit" aria-label="Send">${icon("send", { size: 18 })}</button>
    </div>
  </form>`;

  const list = root.querySelector("#messageList");
  async function refresh() {
    const messages = await db.getMessages(conversationId).catch(() => []);
    list.innerHTML = messages.map((m) => `
      <div class="flex ${m.mine ? "justify-end" : "justify-start"}">
        <div class="chat-bubble ${m.mine ? "mine" : "theirs"}">${escapeHtml(m.content)}<div class="text-[10px] mt-1 ${m.mine ? "text-white/70" : "muted"}">${timeAgo(m.created_at)}</div></div>
      </div>`).join("");
    window.scrollTo({ top: document.body.scrollHeight });
  }
  await refresh();
  const unsubscribe = subscribeToMessages(conversationId, refresh);
  window.addEventListener("hashchange", () => unsubscribe(), { once: true });

  root.querySelector("#sendForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const input = root.querySelector("#messageInput");
    const content = input.value.trim();
    if (!content) return;
    input.value = "";
    try {
      await db.sendMessage(conversationId, content);
      await refresh();
    } catch (error) {
      toast(error.message || "Could not send.", true);
    }
  });
}
