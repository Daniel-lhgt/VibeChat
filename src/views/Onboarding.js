import { TOPICS } from "../lib/constants.js";
import { completeOnboarding } from "../lib/auth.js";
import { validateTopics } from "../lib/validation.js";
import { toast } from "../lib/toast.js";
import { setUser, userSnapshot } from "../state/user.js";

export const full = true;

export async function render(root) {
  const user = userSnapshot();
  if (!user.signedIn) { location.hash = "#/"; return; }
  const picked = new Set();

  root.innerHTML = `
  <div class="min-h-screen px-6 py-10 max-w-md mx-auto flex flex-col justify-center">
    <p class="muted text-xs font-bold tracking-widest mb-2">STEP 1 OF 1</p>
    <h1 class="font-display text-3xl mb-2">What are you into?</h1>
    <p class="muted text-sm mb-6">Pick <b>3 topics</b>. We will follow great accounts for you so your feed feels alive from second one.</p>
    <div class="grid grid-cols-2 gap-2.5 mb-6" id="topicGrid">
      ${TOPICS.map((t) => `
        <button type="button" class="panel rounded-xl px-4 py-3.5 text-left text-sm font-semibold" data-topic="${t.id}" aria-pressed="false">
          <span class="text-lg mr-1.5">${t.emoji}</span>${t.label}
        </button>`).join("")}
    </div>
    <button class="btn-primary" id="continueBtn" disabled>Follow my people →</button>
    <p class="muted text-xs text-center mt-3"><span id="pickCount">0</span>/3 selected</p>
  </div>`;

  const grid = root.querySelector("#topicGrid");
  const continueBtn = root.querySelector("#continueBtn");
  const count = root.querySelector("#pickCount");

  grid.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-topic]");
    if (!btn) return;
    const id = btn.dataset.topic;
    if (picked.has(id)) { picked.delete(id); btn.setAttribute("aria-pressed", "false"); btn.style.borderColor = "var(--edge)"; }
    else if (picked.size < 3) { picked.add(id); btn.setAttribute("aria-pressed", "true"); btn.style.borderColor = "var(--accent)"; }
    else { toast("Three is the magic number — deselect one first.", true); return; }
    count.textContent = picked.size;
    continueBtn.disabled = picked.size !== 3;
  });

  continueBtn.addEventListener("click", async () => {
    const err = validateTopics([...picked]);
    if (err) return toast(err, true);
    continueBtn.disabled = true;
    try {
      const result = await completeOnboarding([...picked]);
      setUser(result.user);
      toast("Your feed is live ✨");
      location.hash = "#/home";
    } catch (error) {
      toast(error.message || "Could not finish onboarding.", true);
      continueBtn.disabled = false;
    }
  });
}
