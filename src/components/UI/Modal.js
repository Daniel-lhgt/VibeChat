export function openModal(html) {
  const root = document.getElementById("modal-root");
  root.innerHTML = `<div class="modal-backdrop" id="modalBackdrop"><div class="modal-card">${html}</div></div>`;
  const backdrop = root.querySelector("#modalBackdrop");
  backdrop.addEventListener("click", (e) => { if (e.target === backdrop) closeModal(); });
  return root.querySelector(".modal-card");
}

export function closeModal() {
  document.getElementById("modal-root").innerHTML = "";
}

export function confirmModal({ title, body, confirmLabel = "Confirm", danger = false }) {
  return new Promise((resolve) => {
    const card = openModal(`
      <h2 class="font-display text-xl mb-2">${title}</h2>
      <p class="muted text-sm mb-5">${body}</p>
      <div class="flex gap-2 justify-end">
        <button class="btn-ghost" data-modal="cancel">Cancel</button>
        <button class="btn-primary" data-modal="ok" ${danger ? 'style="background:#ef4444;box-shadow:none"' : ""}>${confirmLabel}</button>
      </div>`);
    card.querySelector('[data-modal="cancel"]').onclick = () => { closeModal(); resolve(false); };
    card.querySelector('[data-modal="ok"]').onclick = () => { closeModal(); resolve(true); };
  });
}
