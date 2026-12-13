# VibeChat — Product Implementation Plan (30 Days)

## Week 1 — Core Experience (Pillars 1, 2, 4, 10, 12)
- Day 1–2: Vite scaffold, Tailwind, Liquid Glass design tokens, hash router.
- Day 3–4: Auth flow (sign up, OTP verify, Google), onboarding (3 topics → auto-follow).
- Day 5–7: Vibes (create with mood + image), feed with 24h shuffle, optimistic likes, skeletons.

## Week 2 — Hidden Systems (Pillars 3, 5, 6, 7, 11)
- Day 8–9: Profile pages, permanent history, edit flow.
- Day 10–11: DMs (1-on-1) + realtime listeners.
- Day 12–13: Bot engagement triggers in the database, seed personas, rate-limit trigger.
- Day 14: Report/block, moderation tables.

## Week 3 — Stories & Polish (Pillar 8)
- Day 15–17: Story player (90s, auto-advance, tap zones, hold to pause), story composer.
- Day 18–19: Notifications with batching + quiet hours.
- Day 20–21: Explore (trending moods, search), analytics wiring.

## Week 4 — Hardening & Launch (Pillar 9)
- Day 22–24: Empty/error states everywhere, 404, offline banner.
- Day 25–27: Performance pass, mobile QA, PWA manifest.
- Day 28–30: Netlify deploy, domain, launch post.

## Current status
Week 1–4 scope is implemented in this repository (frontend + demo backend + Supabase migrations). Remaining manual steps: create the Supabase project, run migrations + seed, add `.env.local`, connect Netlify.
