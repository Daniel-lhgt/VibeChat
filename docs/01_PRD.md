# VibeChat — Product Requirements Document

## 1. Vision
VibeChat is a social network that feels like a high-end native app: premium, fast, emotional, social. It prioritizes mental well-being (Night Owl mode, quiet hours) and makes every user feel seen from Day 1 (the Alive Engine).

- **Tagline:** Your people, your moments, your vibe.
- **Differentiation:** Liquid Glass UI, time-aware themes, mood-tagged vibes, a feed that is never empty.

## 2. The 12 Pillars
1. **The UI (Liquid Glass)** — solid feed cards for readability and performance; glass only on the bottom nav, top header, modals, and floating action buttons.
2. **The Feed (24h Shuffle)** — fresh vibes first; if fewer than 10 posts exist in the last 24h, older high-engagement vibes are shuffled in. No empty screens.
3. **The Expiry (Gradual Fade)** — vibes leave the main feed after ~24h but live forever on the profile.
4. **The Mood Tag** — every vibe carries a mood: 🔥 😌 💀 🧠 😔.
5. **The Scope Cut** — 1-on-1 DMs and Stories only. No group chats in V1.
6. **The "Alive" Engine (Bots)** — 30 AI personas that post, like, and comment; every real user's first post is engaged within ~5 minutes. Never publicly labeled.
7. **Safety & Moderation** — Report/Block on every post and profile; admin cleanup via Supabase tables.
8. **Analytics** — privacy-friendly analytics slot (Plausible-ready) on the deployed domain.
9. **Error & Empty States** — skeleton loaders, custom 404, offline banner, designed empty states.
10. **Onboarding Flow** — sign up → 6-digit OTP → pick 3 topics → auto-follow bots → land on a full feed.
11. **Rate Limiting & Anti-Spam** — max 5 vibes per hour, enforced in the client AND in the database.
12. **Optimistic UI & Skeletons** — likes update instantly before the database confirms; skeletons replace blank screens.

## 3. V1 Features
| Feature | Spec |
|---|---|
| Auth | Email + 6-digit OTP, Google sign-in. No magic links. |
| Vibes | 280 chars max, optional image, required mood tag. |
| Feed | Followed accounts + self, 24h window, anti-empty shuffle. |
| Interactions | Like (❤️), comments, 1-on-1 DMs. |
| Stories | Images, 90-second player, auto-advance, tap right/left, hold to pause, 24h expiry. |
| Notifications | Batched likes ("Alex and 3 others liked your vibe"). Zero delivery 20:00–05:00. |
| Safety | Report, block, rate limits. |
| Profiles | Bio, topics, stats, permanent post history, edit flow. |

## 4. Out of scope (V2/V3)
Vibe Echo (audio-reactive likes), custom themes (Cyberpunk/Sunset), Mood Graph, custom keyboard toolbar, group chats, direct image replies.

## 5. Success metrics (week 1)
- Sign-up → first vibe conversion ≥ 60%
- Feed load < 1.5s on 4G
- 0 blank screens in the core loop
