export function BottomNav(active) {
  const tabs = [
    { id: "home", icon: "🏠", label: "Home", href: "#/home" },
    { id: "explore", icon: "🔍", label: "Explore", href: "#/explore" },
    { id: "create", icon: "＋", label: "Create", href: "#/create" },
    { id: "chats", icon: "💬", label: "Chats", href: "#/chats" },
    { id: "profile", icon: "👤", label: "Profile", href: "#/profile" }
  ];
  return `
  <nav class="bottom-nav glass" aria-label="Main navigation">
    ${tabs.map((t) => `
      <a href="${t.href}" class="${t.id === active ? "active" : ""}" data-nav="${t.id}">
        <span class="${t.id === "create" ? "grid h-8 w-8 -mt-3 place-items-center rounded-full text-white text-lg" : "text-base"}"
          ${t.id === "create" ? 'style="background:linear-gradient(135deg,var(--accent),var(--accent-2));box-shadow:0 8px 20px -6px rgba(139,92,246,.6)"' : ""}>${t.icon}</span>
        ${t.label}
      </a>`).join("")}
  </nav>`;
}
