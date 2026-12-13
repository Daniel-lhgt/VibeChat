export function EmptyState({ icon = "✨", title, body, ctaLabel, ctaHref }) {
  return `
  <section class="panel rounded-2xl px-6 py-14 text-center my-6">
    <div class="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-2xl text-3xl" style="background:var(--card-2)">${icon}</div>
    <h2 class="font-display text-xl mb-1.5">${title}</h2>
    <p class="muted text-sm max-w-sm mx-auto">${body}</p>
    ${ctaLabel && ctaHref ? `<a href="${ctaHref}" class="btn-primary inline-block mt-5 no-underline">${ctaLabel}</a>` : ""}
  </section>`;
}

export function ErrorState({ message, retryHash = "#/home" }) {
  return `
  <section class="panel rounded-2xl px-6 py-12 text-center my-6">
    <div class="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-2xl text-3xl" style="background:var(--card-2)">⚠️</div>
    <h2 class="font-display text-xl mb-1.5">Something went sideways</h2>
    <p class="muted text-sm max-w-sm mx-auto">${message}</p>
    <a href="${retryHash}" class="btn-ghost inline-block mt-5 no-underline">Try again</a>
  </section>`;
}

export function NotFound() {
  return `
  <section class="panel rounded-2xl px-6 py-16 text-center my-6">
    <h1 class="font-display text-5xl mb-2" style="background:linear-gradient(135deg,var(--accent),var(--accent-2));-webkit-background-clip:text;background-clip:text;color:transparent">404</h1>
    <p class="muted text-sm mb-6">This vibe got lost in the static. Let us take you somewhere warmer.</p>
    <a href="#/home" class="btn-primary inline-block no-underline">Back to your feed</a>
  </section>`;
}
