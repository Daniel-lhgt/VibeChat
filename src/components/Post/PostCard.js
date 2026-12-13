import { timeAgo, compact } from "../../lib/formatters.js";
import { MoodChip } from "./MoodTag.js";

export function escapeHtml(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

export function PostCard(post, { showMenu = true } = {}) {
  const author = post.author || {};
  const name = author.display_name || author.username || "Someone";
  const handle = author.username ? `@${author.username}` : "";
  const avatar = author.avatar_url || "https://i.pravatar.cc/80";
  const likeLabel = post.liked ? "❤️" : "🤍";
  const likeClass = post.liked ? "liked" : "";
  const likeFab = `<button class="glass-fab ${likeClass}" data-action="like" data-id="${post.id}" aria-label="Like">${likeLabel} <b>${compact(post.likes)}</b></button>`;
  const commentFab = `<a class="glass-fab no-underline" href="#/post/${post.id}" aria-label="Comments">💬 <b>${compact(post.comments)}</b></a>`;
  const shareFab = `<button class="glass-fab" data-action="share" data-id="${post.id}" aria-label="Share">↗ Share</button>`;
  const inlineRow = `
    <div class="mt-3 flex flex-wrap items-center gap-2 text-xs">
      <button class="glass-fab ${likeClass} !py-1" data-action="like" data-id="${post.id}">${likeLabel} <b>${compact(post.likes)}</b></button>
      <a class="glass-fab no-underline !py-1" href="#/post/${post.id}">💬 <b>${compact(post.comments)}</b></a>
      <button class="glass-fab !py-1" data-action="share" data-id="${post.id}">↗</button>
    </div>`;
  const text = `<p class="text-[15px] leading-relaxed whitespace-pre-wrap">${escapeHtml(post.content)}</p>`;

  const media = post.image_url ? `
    <div class="post-media">
      <a href="#/post/${post.id}" class="block"><img src="${post.image_url}" alt="Vibe media" class="w-full max-h-[520px] object-cover" loading="lazy" /></a>
      <div class="post-actions-overlay">${likeFab}${commentFab}${shareFab}</div>
    </div>
    <div class="px-4 py-3.5">${text}${inlineRow}</div>` : `
    <div class="px-4 py-3.5">${text}${inlineRow}</div>`;

  return `
  <article class="post-card mb-4" data-post="${post.id}">
    <div class="flex items-center gap-3 px-4 pt-4 pb-3">
      <a href="#/profile/${author.id || ""}" class="h-10 w-10 overflow-hidden rounded-full shrink-0" style="border:1px solid var(--edge)">
        <img src="${avatar}" alt="" class="h-full w-full object-cover" loading="lazy" />
      </a>
      <div class="min-w-0">
        <a href="#/profile/${author.id || ""}" class="block truncate font-semibold text-sm no-underline" style="color:var(--text)">${escapeHtml(name)}</a>
        <div class="muted text-xs truncate">${escapeHtml(handle)} · ${timeAgo(post.created_at)}</div>
      </div>
      <div class="ml-auto">${MoodChip(post.mood)}</div>
      ${showMenu ? `<button class="ml-1 muted text-lg px-1" data-action="post-menu" data-id="${post.id}" data-user="${author.id || ""}" aria-label="Post options">⋯</button>` : ""}
    </div>
    ${media}
  </article>`;
}
