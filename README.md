# VibeChat

A lightweight social chat frontend — posts, stories, private chats, and groups — built with plain HTML, CSS, and JavaScript. No build step required.

## Run it

Open any page directly in a browser, or serve the folder:

```bash
npx serve .
# or
python3 -m http.server 8080
```

Then visit `http://localhost:8080/login.html`.

> `firebase-config.js` is prepared for a future Firebase (Auth/Firestore/Storage) integration but is not wired up yet — the app currently persists all state in `localStorage`.

## Design system

The UI is built on a small shared design system:

- **`assets/styles.css`** — design tokens (color, type, spacing, radius, shadows), light/dark themes, and reusable components: buttons, fields, cards, avatars, badges, dropdowns, modals, toasts, empty states, and page modules (feed, chat, profile, docs).
- **`assets/app.js`** — the `VC` runtime: theme management (no flash on load), app shell (header + bottom navigation mounted on every app page), toasts, dropdown behavior, HTML escaping, relative timestamps, clipboard helper, and demo-data seeding.

Every page loads these two files; page files contain only their own markup and page-specific logic. Typography is Plus Jakarta Sans; icons are Feather.

## Pages

| Page | Purpose |
|---|---|
| `login.html` / `signup.html` / `reset.html` | Auth screens with inline validation and password visibility toggle |
| `dashboard.html` | Feed with stories, composer, post cards, likes, and a comments modal |
| `add.html` | Create posts and groups with previews and validation |
| `chats.html` / `chatPage.html` | Conversation list and chat view (private + group) with reactions, emoji picker, and image sharing |
| `group.html` | Group discovery and list |
| `profile.html` | User/group profiles, follow stats, settings, photo upload, logout |
| `pages/` | About, Contact, FAQ (accordion), Privacy, Terms |
| `404.html` | Not-found page |

## Data layer

All state lives in `localStorage` and is shared across pages (unchanged contracts):

- `theme` — `light` / `dark` (synced across every page)
- `posts` — feed posts (author, text, image, likes, comments); `postsSeeded` flags first-run demo posts
- `users` — chat contacts (seeded on first visit)
- `groups` — groups, with messages stored per group
- `privateChats` — private conversation messages
- `username`, `email`, `password`, `profileImg`, `bio` — current user profile
- `activeChatUser` / `activeGroupId` — context for `chatPage.html`
- `vb_follows` — follow graph used by `profile.html`
