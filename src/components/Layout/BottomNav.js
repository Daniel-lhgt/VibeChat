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
  <nav class="bottom-nav glass" aria-label="Main navigation">
    ${tabs.map((t) => `
      <a href="${t.href}" class="${t.id === active ? "active" : ""}" data-nav="${t.id}" aria-label="${t.label}">
        <span class="${t.id === "create" ? "grid h-8 w-8 -mt-3 place-items-center rounded-full text-white" : ""}"
          ${t.id === "create" ? 'style="background:linear-gradient(135deg,var(--accent),var(--accent-2));box-shadow:0 8px 20px -6px rgba(139,92,246,.6)"' : ""}>${icon(t.icon, { size: t.id === "create" ? 18 : 20 })}</span>
        ${t.label}
      </a>`).join("")}
  </nav>`;
}
