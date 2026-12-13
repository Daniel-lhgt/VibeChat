const routes = [
  { pattern: /^#?\/?$/, loader: () => import("./views/Landing.js"), full: true, public: true },
  { pattern: /^#\/signup/, loader: () => import("./views/SignUp.js"), full: true, public: true },
  { pattern: /^#\/verify/, loader: () => import("./views/VerifyOTP.js"), full: true, public: true },
  { pattern: /^#\/onboarding/, loader: () => import("./views/Onboarding.js"), full: true, public: false },
  { pattern: /^#\/home/, loader: () => import("./views/Home.js") },
  { pattern: /^#\/explore/, loader: () => import("./views/Explore.js") },
  { pattern: /^#\/create/, loader: () => import("./views/CreatePost.js") },
  { pattern: /^#\/post\/([\w-]+)/, loader: () => import("./views/PostDetail.js") },
  { pattern: /^#\/chats/, loader: () => import("./views/Chats.js") },
  { pattern: /^#\/chat\/([\w-]+)/, loader: () => import("./views/ChatRoom.js") },
  { pattern: /^#\/profile/, loader: () => import("./views/Profile.js") },
  { pattern: /^#\/settings/, loader: () => import("./views/Settings.js") },
  { pattern: /^#\/notifications/, loader: () => import("./views/Notifications.js") }
];

let renderToken = 0;

export async function route(app, user) {
  const token = ++renderToken;
  const hash = location.hash || "#/";
  const params = new URLSearchParams(hash.split("?")[1] || "");
  const match = routes.find((r) => r.pattern.test(hash));

  if (!match) {
    const { NotFound } = await import("./components/UI/EmptyState.js");
    app.innerHTML = `<main class="view">${NotFound()}</main>`;
    return;
  }

  if (!match.public && !user.signedIn) {
    location.hash = "#/";
    return;
  }
  if (user.signedIn && user.onboarded && (match.pattern.test("#/") || hash.startsWith("#/signup"))) {
    location.hash = "#/home";
    return;
  }
  if (user.signedIn && !user.onboarded && !hash.startsWith("#/onboarding") && !hash.startsWith("#/verify")) {
    location.hash = "#/onboarding";
    return;
  }

  const view = await match.loader();
  const target = match.full ? app : null;
  if (match.full) {
    await view.render(target, params);
  } else {
    await view.render(app, params);
  }
  if (token !== renderToken) return;
  window.scrollTo({ top: 0 });
}

export function queryFromHash() {
  return new URLSearchParams((location.hash || "").split("?")[1] || "");
}
