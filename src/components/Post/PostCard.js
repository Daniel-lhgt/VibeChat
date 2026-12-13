import { timeAgo, compact } from "../../lib/formatters.js";
import { MoodChip } from "./MoodTag.js";
import { icon } from "../UI/Icon.js";

export function escapeHtml(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

export function PostCard(post, { showMenu = true } = {}) {
  const author = post.author || {};
  const name = author.display_name || author.username || "Someone";
  const handle = author.username ? `@${author.username}` : "";
  const avatar = author.avatar_url || "https://i.pravatar.cc/80";

  const likeBtn = `<button class="action-btn ${post.liked ? "liked" : ""}" data-action="like" data-id="${post.id}" aria-label="Like">${icon("heart", { size: 17, filled: !!post.liked })}<span>${compact(post.likes)}</span></button>`;
  const commentBtn = `<a class="action-btn no-underline" href="#/post/${post.id}" aria-label="Comments">${icon("message-circle", { size: 17 })}<span>${compact(post.comments)}</span></a>`;
  const shareBtn = `<button class="action-btn" data-action="share" data-id="${post.id}" aria-label="Share">${icon("share-2", { size: 17 })}<span>Share</span></button>`;
  const pill = `<div class="action-pill">${likeBtn}<span class="action-divider"></span>${commentBtn}<span class="action-divider"></span>${shareBtn}</div>`;

  const text = `<p class="text-[15px] leading-relaxed whitespace-pre-wrap">${escapeHtml(post.content)}</p>`;

  const body = post.image_url ? `
    <div class="px-3">
      <div class="post-media relative overflow-hidden rounded-2xl">
        <a href="#/post/${post.id}" class="block"><img src="${post.image_url}" alt="Vibe media" class="w-full max-h-[520px] object-cover" loading="lazy" /></a>
        <div class="post-pill-overlay">${pill}</div>
      </div>
    </div>
    <div class="px-4 pb-4 pt-3">${text}</div>` : `
    <div class="px-4 pb-4 pt-1">${text}<div class="mt-3">${pill}</div></div>`;

  return `
  <article class="post-card mb-4" data-post="${post.id}">
    <div class="flex items-center gap-3 px-4 pt-4 pb-3">
      <a href="#/profile/${author.id || ""}" class="avatar-ring h-10 w-10 shrink-0">
        <img src="${avatar}" alt="" loading="lazy" />
      </a>
      <div class="min-w-0">
        <a href="#/profile/${author.id || ""}" class="block truncate font-semibold text-sm no-underline" style="color:var(--text)">${escapeHtml(name)}</a>
        <div class="muted text-xs truncate">${escapeHtml(handle)} · ${timeAgo(post.created_at)}</div>
      </div>
      <div class="ml-auto flex items-center gap-1.5">
        ${MoodChip(post.mood)}
        ${showMenu ? `<button class="muted p-1" data-action="post-menu" data-id="${post.id}" data-user="${author.id || ""}" aria-label="Post options">${icon("more-horizontal", { size: 18 })}</button>` : ""}
      </div>
    </div>
    ${body}
  </article>`;
}
