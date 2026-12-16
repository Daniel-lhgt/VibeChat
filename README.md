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

## Pages

| Page | Purpose |
|---|---|
| `login.html` / `signup.html` / `reset.html` | Mock auth (credentials kept in `localStorage`) |
| `dashboard.html` | Feed with stories, posts, likes, and comments |
| `add.html` | Create posts and groups |
| `chats.html` / `chatPage.html` | Conversation list and chat view (private + group) |
| `group.html` | Group list |
| `profile.html` | User/group profiles, follow stats, settings |
| `pages/` | About, Contact, FAQ, Privacy, Terms |

## Data layer

All state lives in `localStorage` and is shared across pages:

- `theme` — `light` / `dark` (every page syncs on load)
- `posts` — feed posts (author, text, image, likes, comments)
- `users` — chat contacts
- `groups` — groups, with messages stored per group
- `privateChats` — private conversation messages
- `username`, `email`, `password`, `profileImg`, `bio` — current user profile
- `activeChatUser` / `activeGroupId` — context for `chatPage.html`
- `vb_follows` — follow graph used by `profile.html`
