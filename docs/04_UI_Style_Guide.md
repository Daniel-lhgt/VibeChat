# VibeChat — UI Style Guide (Liquid Glass)

## The Glassmorphism Rule
Glass (`backdrop-filter: blur(18px) saturate(1.6)`) is allowed ONLY on:
1. The bottom navigation
2. The top header
3. Modals and their backdrop
4. Floating action buttons on images

Feed cards, lists, and panels are SOLID. Glass everywhere = lag + visual fatigue.

## Hybrid Post Card
- Top: solid header — avatar, name, handle · time, mood chip, ⋯ menu.
- Middle: full-width media. Floating glass action buttons (like / comment / share) sit directly ON the image.
- Text-only posts render the action row inline below the text.
- Bottom: vibe text on a solid background for 100% readability.

## Themes
| Theme | Background | Card | Use |
|---|---|---|---|
| Light | `#f6f5fb` | `#ffffff` | Daytime default option |
| Dark | `#0b0b12` | `#14141f` | Default |
| Night Owl | `#000000` | `#0a0a0f` | Auto 20:00–05:00 (pure OLED) |

Switching is instant (`data-theme` attribute), persisted in localStorage, no flash on load.

## Color tokens
- Accent: violet `#8b5cf6` → pink `#f472b6` gradient (buttons, create tab, story rings, banners).
- Text/muted/edges come from CSS variables per theme — never hardcode hex in components.

## Typography
- Display: Space Grotesk (headings, numbers, logo).
- Body: DM Sans.
- Section labels: 12px, bold, letter-spaced uppercase.

## Motion
- View enter: 250ms fade + 6px rise.
- Glass buttons: `scale(0.92)` on press.
- Skeletons: shimmer sweep, 1.3s loop.
- Respect `prefers-reduced-motion` in a future pass.

## Mood palette
🔥 fire · 😌 calm · 💀 skull · 🧠 brain · 😔 sad — always rendered as a chip next to the timestamp.

## Empty states
Every list view ships with a designed empty state (icon, title, one-line body, optional CTA). Never a blank screen.
