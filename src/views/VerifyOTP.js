import { verifyOtp, sendOtp, hasSupabase } from "../lib/auth.js";
import { validateOtp } from "../lib/validation.js";
import { toast } from "../lib/toast.js";
import { setUser } from "../state/user.js";

export const full = true;

export async function render(root) {
  const email = sessionStorage.getItem("vibechat-pending-email");
  if (!email) { location.hash = "#/signup"; return; }

  root.innerHTML = `
  <div class="min-h-screen px-6 py-10 max-w-md mx-auto flex flex-col justify-center text-center">
    <div class="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-2xl text-2xl" style="background:linear-gradient(135deg,var(--accent),var(--accent-2))">✉️</div>
    <h1 class="font-display text-3xl mb-2">Check your inbox</h1>
    <p class="muted text-sm mb-8">We sent a 6-digit code to <b>${email}</b>.<br/>Enter it below to verify it is really you.</p>
    <form id="otpForm" class="flex flex-col gap-3" novalidate>
      <input class="input text-center text-2xl tracking-[0.5em] font-display" id="otpInput" inputmode="numeric" maxlength="6" placeholder="••••••" autocomplete="one-time-code" />
      <button class="btn-primary" id="verifyBtn" type="submit">Verify & continue</button>
    </form>
    <button class="btn-ghost mt-4" id="resendBtn">Resend code</button>
    ${hasSupabase ? "" : `<p class="muted text-xs mt-8" id="demoHint">Demo mode: your code will appear here after it is sent.</p>`}
  </div>`;

  const input = root.querySelector("#otpInput");
  input.focus();
  input.addEventListener("input", () => { input.value = input.value.replace(/\D/g, "").slice(0, 6); });

  root.querySelector("#otpForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const err = validateOtp(input.value);
    if (err) return toast(err, true);
    root.querySelector("#verifyBtn").disabled = true;
    try {
      const result = await verifyOtp(email, input.value);
      setUser(result.user);
      sessionStorage.removeItem("vibechat-pending-email");
      sessionStorage.removeItem("vibechat-pending-signup");
      location.hash = result.user?.onboarded ? "#/home" : "#/onboarding";
    } catch (error) {
      toast(error.message || "Verification failed. Try again.", true);
      root.querySelector("#verifyBtn").disabled = false;
    }
  });

  root.querySelector("#resendBtn").addEventListener("click", async () => {
    try {
      const result = await sendOtp(email);
      if (result?.demoCode) toast(`Demo code: ${result.demoCode}`);
      else toast("A new code is on its way.");
    } catch (error) {
      toast(error.message || "Could not resend.", true);
    }
  });
}
