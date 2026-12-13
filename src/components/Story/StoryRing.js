export function StoryRing(story, size = 56, seen = false) {
  const author = story.author || {};
  return `
  <button class="flex flex-col items-center gap-1.5 shrink-0" data-action="open-story" data-id="${story.id}" aria-label="Open story">
    <span class="story-ring ${seen ? "seen" : ""}" style="width:${size}px;height:${size}px;display:block">
      <img src="${story.image_url || author.avatar_url || "https://i.pravatar.cc/80"}" alt="" class="h-full w-full rounded-full object-cover" style="border:2px solid var(--card)" loading="lazy" />
    </span>
    <span class="text-[11px] muted truncate" style="max-width:${size + 12}px">${(author.username || "story").slice(0, 10)}</span>
  </button>`;
}
