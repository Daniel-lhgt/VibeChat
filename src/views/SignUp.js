import { signUp, signInWithGoogle, sendOtp, hasSupabase } from "../lib/auth.js";
import { validateEmail, validatePassword, validateUsername, validateDisplayName } from "../lib/validation.js";
import { toast } from "../lib/toast.js";
import { setUser, userSnapshot } from "../state/user.js";

export const full = true;

export async function render(root) {
  const user = userSnapshot();
  if (user.signedIn) { location.hash = user.onboarded ? "#/home" : "#/onboarding"; return; }
  const signinMode = location.hash.includes("mode=signin");

  root.innerHTML = `
  <div class="min-h-screen px-6 py-10 max-w-md mx-auto flex flex-col justify-center">
    <a href="#/" class="muted text-sm no-underline mb-6">← Back</a>
    <h1 class="font-display text-3xl mb-1">${signinMode ? "Welcome back" : "Create your account"}</h1>
    <p class="muted text-sm mb-6">${signinMode ? "Sign in and pick up where you left off." : "Join your people. Your VibeChat starts here."}</p>
    <form id="signupForm" class="flex flex-col gap-3" novalidate>
      <input class="input" id="fEmail" type="email" placeholder="Email address" autocomplete="email" />
      <input class="input" id="fPassword" type="password" placeholder="Password (8+ characters)" autocomplete="${signinMode ? "current" : "new"}-password" />
      <div id="signupOnly" class="flex flex-col gap-3">
        <input class="input" id="fUsername" placeholder="Username (e.g. alex_makes)" autocomplete="username" />
        <input class="input" id="fName" placeholder="Display name" autocomplete="name" />
      </div>
      <button class="btn-primary mt-2" id="submitBtn" type="submit">${signinMode ? "Send sign-in code" : "Create account"}</button>
    </form>
    <div class="flex items-center gap-3 my-5"><span class="flex-1" style="height:1px;background:var(--edge)"></span><span class="muted text-xs">or</span><span class="flex-1" style="height:1px;background:var(--edge)"></span></div>
    <button class="btn-ghost" id="googleBtn">Continue with Google</button>
    <p class="muted text-xs text-center mt-6">${signinMode ? "New here?" : "Already have an account?"}
      <a class="font-semibold no-underline" style="color:var(--accent)" href="#/signup${signinMode ? "" : "?mode=signin"}">${signinMode ? "Create an account" : "Sign in"}</a></p>
  </div>`;

  const form = root.querySelector("#signupForm");
  const signupOnly = root.querySelector("#signupOnly");
  if (signinMode) signupOnly.remove();

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = root.querySelector("#fEmail").value.trim();
    const password = root.querySelector("#fPassword").value;
    const err = validateEmail(email) || validatePassword(password);
    if (err) return toast(err, true);
    sessionStorage.setItem("vibechat-pending-email", email);
    root.querySelector("#submitBtn").disabled = true;
    try {
      if (signinMode) {
        await sendOtp(email);
      } else {
        const username = root.querySelector("#fUsername").value.trim().toLowerCase();
        const display_name = root.querySelector("#fName").value.trim();
        const nameErr = validateUsername(username) || validateDisplayName(display_name);
        if (nameErr) { toast(nameErr, true); root.querySelector("#submitBtn").disabled = false; return; }
        sessionStorage.setItem("vibechat-pending-signup", JSON.stringify({ username, display_name }));
        if (hasSupabase) await signUp({ email, password, username, display_name });
        const otp = await sendOtp(email);
        if (otp?.demoCode) toast(`Demo code: ${otp.demoCode}`);
      }
      location.hash = "#/verify";
    } catch (error) {
      toast(error.message || "Could not continue. Try again.", true);
    } finally {
      const btn = root.querySelector("#submitBtn");
      if (btn) btn.disabled = false;
    }
  });

  root.querySelector("#googleBtn").addEventListener("click", async () => {
    try {
      const result = await signInWithGoogle();
      if (result.user) {
        setUser(result.user);
        const fresh = userSnapshot();
        location.hash = fresh.onboarded ? "#/home" : "#/onboarding";
      } else if (hasSupabase) {
        toast("Complete the Google popup to continue.");
      }
    } catch (error) {
      toast(error.message || "Google sign-in failed.", true);
    }
  });
}
