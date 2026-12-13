import { hasSupabase } from "../lib/supabase.js";
import { userSnapshot } from "../state/user.js";
import { icon } from "../components/UI/Icon.js";

export const full = true;

export async function render(root) {
  const user = userSnapshot();
  if (user.signedIn) { location.hash = user.onboarded ? "#/home" : "#/onboarding"; return; }
  root.innerHTML = `
  <div class="min-h-screen px-6 py-10 max-w-lg mx-auto flex flex-col justify-center">
    <div class="text-center">
      <span class="mx-auto mb-6 grid h-16 w-16 place-items-center rounded-2xl text-white" style="background:linear-gradient(135deg,var(--accent),var(--accent-2))">${icon("zap", { size: 28 })}</span>
      <h1 class="font-display text-4xl leading-tight mb-3">Your people.<br/>Your moments.<br/><span style="background:linear-gradient(135deg,var(--accent),var(--accent-2));-webkit-background-clip:text;background-clip:text;color:transparent">Your vibe.</span></h1>
      <p class="muted text-[15px] mb-8">VibeChat is the social home that feels like it was designed for exactly one person: you. Post vibes, ride stories, and never feel ignored on day one.</p>
    </div>
    <div class="grid grid-cols-3 gap-3 mb-8 text-center">
      <div class="panel rounded-2xl py-4"><span class="inline-block" style="color:var(--accent)">${icon("heart", { size: 22 })}</span><div class="text-xs mt-1.5 font-semibold">Mood vibes</div></div>
      <div class="panel rounded-2xl py-4"><span class="inline-block" style="color:var(--accent)">${icon("moon", { size: 22 })}</span><div class="text-xs mt-1.5 font-semibold">Night Owl mode</div></div>
      <div class="panel rounded-2xl py-4"><span class="inline-block" style="color:var(--accent)">${icon("message-circle", { size: 22 })}</span><div class="text-xs mt-1.5 font-semibold">Real-time DMs</div></div>
    </div>
    ${hasSupabase ? "" : `<div class="panel rounded-xl px-4 py-3 mb-6 text-xs muted text-center">Running in <b>demo mode</b> — everything works locally. Add Supabase keys in <code>.env.local</code> to go live.</div>`}
    <a href="#/signup" class="btn-primary block text-center no-underline mb-3">Get started — it's free</a>
    <a href="#/signup?mode=signin" class="btn-ghost block text-center no-underline">I already have an account</a>
  </div>`;
}
