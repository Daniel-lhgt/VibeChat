import { timeAgo } from "../../lib/formatters.js";
import { escapeHtml } from "./PostCard.js";

export function CommentItem(comment) {
  const author = comment.author || {};
  return `
  <div class="flex gap-3 py-3" data-comment="${comment.id}">
    <a href="#/profile/${author.id || ""}" class="h-8 w-8 overflow-hidden rounded-full shrink-0" style="border:1px solid var(--edge)">
      <img src="${author.avatar_url || "https://i.pravatar.cc/64"}" alt="" class="h-full w-full object-cover" loading="lazy" />
    </a>
    <div class="min-w-0 flex-1 rounded-2xl px-3.5 py-2.5" style="background:var(--card-2);border:1px solid var(--edge)">
      <div class="flex items-center gap-2">
        <span class="text-sm font-semibold truncate">${escapeHtml(author.display_name || author.username || "Someone")}</span>
        <span class="muted text-[11px]">${timeAgo(comment.created_at)}</span>
      </div>
      <p class="text-sm mt-0.5 whitespace-pre-wrap break-words">${escapeHtml(comment.content)}</p>
    </div>
  </div>`;
}
