let timers = [];
export function toast(message, isError = false) {
  const root = document.getElementById("toast-root");
  if (!root) return;
  const el = document.createElement("div");
  el.className = "toast" + (isError ? " error" : "");
  el.textContent = message;
  root.appendChild(el);
  timers.push(setTimeout(() => el.remove(), 2600));
}
export function clearToasts() {
  timers.forEach(clearTimeout);
  timers = [];
}
