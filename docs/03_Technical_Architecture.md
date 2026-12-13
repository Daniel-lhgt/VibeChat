# VibeChat — Technical Architecture

## Stack
- **Frontend:** Vite + Vanilla JS + Tailwind CSS, nanostores for reactive state, hash router.
- **Backend:** Supabase (Postgres, Auth incl. email OTP + Google, Realtime, Storage).
- **Hosting:** Netlify (SPA redirect via `_redirects` / `netlify.toml`).

## Dual-mode backend
`src/lib/supabase.js` detects `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY`. If absent, `src/lib/db.js` routes every call to `src/lib/demo.js`, a localStorage backend that mirrors the exact same API — including the bot engine and rate limits. This lets the product run fully before keys exist and keeps local dev instant.

## Database (Supabase migrations)
- `001_initial_schema.sql` — profiles, posts, post_likes, comments, follows, conversations, messages, stories, notifications, reports, blocks + `handle_new_user` trigger (auto-creates the profile, uniquifies usernames).
- `002_storage_buckets.sql` — public `posts`, `stories`, `avatars` buckets, folder-scoped write policies (`{uid}/...` paths only).
- `003_rls_policies.sql` — full Row Level Security: users read everything social, write/delete only their own rows; messages/conversations readable by participants only; notifications readable/updatable by owner.
- `004_functions_triggers.sql` —
  - `enforce_post_rate_limit`: rejects the 6th post in an hour (bots exempt).
  - `notify_on_like` / `notify_on_comment`: notification rows.
  - `bots_engage_first_post`: a real user's first post gets 5 random bot likes (spread over ≤4 min) and ~60% chance of bot comments (≤5 min).
  - `open_conversation`, `complete_onboarding`: RPCs used by the client.

## Seed (`seed.sql`)
30 bot personas with fixed UUIDs, topic tags, seeded posts/likes/comments/follows/stories. To the app they are ordinary profiles (`is_bot = true` is never exposed by RLS-selected columns the UI reads).

## Frontend layout
```
src/
├── lib/       pure logic: supabase, demo backend, db facade, auth, realtime,
│              notifications batching, validation, formatters, storage, toast
├── state/     nanostores: user, feed, theme, notifications, chats, stories
├── components/Layout (TopBar, BottomNav), UI (Modal, Skeleton, EmptyState),
│              Post (PostCard, MoodTag, CommentItem), Story (StoryRing, StoryPlayer)
└── views/     Landing, SignUp, VerifyOTP, Onboarding, Home, Explore, CreatePost,
               PostDetail, Chats, ChatRoom, Profile, Settings, Notifications
```

## Feed algorithm (both modes)
1. Fetch up to 60 recent posts from followed accounts + self.
2. Keep posts newer than 24h, newest first.
3. If fewer than 10, append older posts sorted by engagement (shuffled in demo mode).
4. Old posts never delete — the profile query ignores the window.

## Night Owl mode
`state/theme.js` computes the applied theme every minute: `auto` pick maps to `night` (pure OLED black) between 20:00 and 05:00, otherwise `dark`. An inline script in `index.html` applies the same rule before first paint (no flash).

## Security notes
- Firebase-style service keys never appear in the repo; only the anon key is used client-side.
- RLS is the enforcement layer; client checks are UX only.
- Storage uploads are scoped to `auth.uid()` folder prefixes.
- Never commit `.env.local`.
