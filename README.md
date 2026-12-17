# VibeChat

A lightweight social chat frontend — posts, stories, private chats, groups, notifications, and profiles — built with plain HTML, CSS, and JavaScript. No build step required.

VibeChat runs as a **single-page application**: one persistent app shell, hash-based client-side routing, and no full-page reloads while navigating. All data is simulated locally for the UI stage of the project.

## Run it

```bash
npx serve .
# or
python3 -m http.server 8080
```

Then visit `http://localhost:8080`. Opening `index.html` directly from disk also works.

Demo credentials: any email + password (min 6 chars) on the login screen, or create an account via **Sign up**.

> `firebase-config.js` is prepared for a future Firebase (Auth/Firestore/Storage) integration but is deliberately **not wired up** — the app persists everything in `localStorage`/`sessionStorage`.

## Architecture

```
index.html                 app shell (header, sidebar, bottom nav, #view container)
assets/styles.css          design system: tokens, themes, components, all screens
assets/js/util.js          VC helpers: esc, icons, toasts, popovers, time, files
assets/js/db.js            VC.data — modular localStorage data layer (seed, CRUD)
assets/js/shell.js         VC.theme (light/dark/auto + accents) + persistent shell
assets/js/router.js        hash router: History-aware, scroll memory, error isolation
assets/js/main.js          bootstrap: routes, auth guard, 404/error states
assets/js/views/           one module per screen group (auth, feed, messages, social, user)
```

### Routing

All navigation happens through hash routes, so deep links and refreshes work on any static host:

| Route | Screen |
|---|---|
| `#/home` | Feed: stories, composer, For You / Following / Trending tabs |
| `#/chats`, `#/chat/u:ID`, `#/chat/g:ID` | Conversations, private chat, group chat |
| `#/groups`, `#/groupDetail/:id` | Community discovery, group details |
| `#/create`, `#/create/group` | Create post / create group |
| `#/profile`, `#/user/:id` | Own profile, other users |
| `#/notifications`, `#/search`, `#/settings`, `#/post/:id` | Secondary screens |
| `#/login`, `#/signup`, `#/reset` | Auth (guarded) |

The shell stays mounted; only `#view` swaps. Scroll positions are remembered per route, composer/chat drafts survive navigation (`sessionStorage`), and the session itself lives in `sessionStorage` (`vc_session`). Legacy URLs (`dashboard.html`, `chats.html`, `profile.html`, …) redirect into the SPA.

### Data layer

All persistence flows through `VC.data.*` (defined in `assets/js/db.js`) so the local implementation can later be swapped for Firebase without touching UI code:

- `posts` — feed posts (likes, comments, replies, bookmarks; `likedByMe`/`savedByMe` flags)
- `users`, `vb_follows` — contacts and the follow graph
- `groups` — communities with per-group `messages`, members, categories
- `privateChats` — private conversations (keyed by sorted user pair)
- `stories` — 24h auto-expiring stories
- `notifications` — in-app activity feed with unread badge
- `vc_activity` — activity score, daily streak, badges
- `vc_settings` — theme (`light`/`dark`/`auto`), accent color, privacy toggles
- `username`, `email`, `password`, `profileImg`, `coverImg`, `bio` — current user profile

### Simulated features (local demo only)

Likes, comments, replies, bookmarks, follows, story viewing/creation with 24h expiry, private & group messaging with typing indicators, read receipts (✓✓), reactions, voice-message UI, auto-replies, engagement notifications, badges, streaks, and activity scores are all **simulated in the browser**. No real-time delivery, presence, or server sync exists.

### Standalone docs

`pages/` (About, Contact, FAQ, Privacy, Terms) are simple standalone pages sharing the design system via `assets/styles.css` + `assets/app.js`.
