export function PostSkeleton() {
  return `
  <div class="post-card p-4 mb-4">
    <div class="flex items-center gap-3 mb-3">
      <div class="skeleton h-10 w-10 rounded-full"></div>
      <div class="flex-1"><div class="skeleton h-3 w-32 mb-2"></div><div class="skeleton h-2.5 w-20"></div></div>
    </div>
    <div class="skeleton h-3 w-full mb-2"></div>
    <div class="skeleton h-3 w-3/4 mb-3"></div>
    <div class="skeleton h-44 w-full rounded-xl"></div>
  </div>`;
}

export function FeedSkeleton() {
  return `<div>${PostSkeleton()}${PostSkeleton()}${PostSkeleton()}</div>`;
}
