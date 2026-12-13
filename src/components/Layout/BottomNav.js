import { icon } from "../UI/Icon.js";

export function BottomNav(active) {
  const tabs = [
    { id: "home", icon: "home", label: "Home", href: "#/home" },
    { id: "explore", icon: "search", label: "Explore", href: "#/explore" },
    { id: "create", icon: "plus", label: "Create", href: "#/create" },
    { id: "chats", icon: "message-circle", label: "Chats", href: "#/chats" },
    { id: "profile", icon: "user", label: "Profile", href: "#/profile" }
  ];
  return `
  <nav class="bottom-nav" aria-label="Main navigation">
    ${tabs.map((t) => `
      <a href="${t.href}" class="${t.id === active ? "active" : ""}" data-nav="${t.id}" aria-label="${t.label}">
        <span class="${t.id === "create" ? "nav-fab" : ""}">${icon(t.icon, { size: t.id === "create" ? 20 : 22 })}</span>
        ${t.label}
      </a>`).join("")}
  </nav>`;
}
