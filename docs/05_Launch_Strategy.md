# VibeChat — Launch Strategy

## Positioning
"The social app that feels alive from your very first post." Lead with the emotional promise (never ignored, calm by design), not the feature list.

## Pre-launch (week 1)
1. Deploy to Netlify, wire vibechat.netlify.app, add Plausible.
2. Seed the Alive Engine (run `supabase/seed.sql`) so the first visitor sees a living feed.
3. Test the golden path on a real phone: signup → OTP → onboarding → first post → bot engagement ≤ 5 min.

## Launch day
- Post the app on X/Threads/Reddit with a 20-second screen recording: Night Owl auto-switch + bots liking your first post live.
- Frame: "I built a social network where you can never post into the void."
- CTA: vibechat.netlify.app, free, no install (PWA).

## Week 1 growth loops
- Batched like notifications re-engage posters ("Alex and 3 others liked your vibe").
- Mood chips make screenshots distinctive — encourage share-backs.
- Story rings create daily return visits.

## Guardrails
- Quiet hours are a feature — market it, never disable it for "engagement".
- Never label or expose bots publicly; if asked directly, answer honestly that the community is seeded and growing.
- Watch rate-limit rejections in Supabase logs as a spam signal.

## Metrics to watch
- D1 retention (target ≥ 25%), posts per active user, feed emptiness rate (target 0%), report volume.
