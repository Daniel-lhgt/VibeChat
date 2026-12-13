# ⚡ VibeChat

Your people, your moments, your vibe. A premium-feeling social network with a Liquid Glass UI, mood-tagged vibes, a never-empty feed, and a Night Owl mode that respects your sleep.

## Quick start

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
```

The app runs immediately in **demo mode** — a local backend with 30 seeded bot personas, the full feed algorithm, rate limits, and quiet hours. No accounts needed beyond the in-app flow (the demo OTP is shown in a toast).

## Go live (Supabase + Netlify)

1. Create a free project at [supabase.com](https://supabase.com).
2. In the Supabase SQL editor, run `supabase/migrations/001…004` in order, then `supabase/seed.sql` (30 bot personas + seeded feed).
3. Enable **Email OTP** and **Google** under Authentication → Providers (Google needs OAuth credentials).
4. Copy `.env.example` to `.env.local` and paste your project URL + anon key.
5. Push to GitHub, connect the repo to Netlify (build `npm run build`, publish `dist`), or deploy manually. `netlify.toml` and `public/_redirects` are already set up.

## Architecture

```
docs/        PRD, 30-day plan, architecture, style guide, launch strategy
supabase/    schema, storage, RLS, triggers (rate limit, bots, notifications) + seed
src/lib/     dual-mode backend: Supabase client OR local demo engine, auth, realtime,
             notification batching, validation, formatters, image compression
src/state/   nanostores: user, feed, theme (Night Owl), notifications, chats, stories
src/components/  TopBar, BottomNav, PostCard, MoodTag, Modal, Skeleton, EmptyState,
                 StoryRing, StoryPlayer
src/views/   Landing, SignUp, VerifyOTP, Onboarding, Home, Explore, CreatePost,
             PostDetail, Chats, ChatRoom, Profile, Settings, Notifications
```

Full details in [docs/03_Technical_Architecture.md](docs/03_Technical_Architecture.md).

## The 12 Pillars

Liquid Glass UI · 24h shuffle feed · gradual expiry (profile = forever) · mood tags · scope cut (1-on-1 DMs + Stories only) · the Alive Engine (30 bots) · safety & moderation · analytics-ready · error/empty states · onboarding (3 topics → auto-follow) · rate limiting (5 vibes/hour, client + database) · optimistic UI & skeletons.

## Security

Row Level Security on every table; users can only write their own rows. Storage uploads scoped to per-user folders. Only the Supabase anon key reaches the client; never commit `.env.local`.
