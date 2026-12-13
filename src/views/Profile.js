import { db } from "../lib/db.js";
import { TopBar, afterTopBar } from "../components/Layout/TopBar.js";
import { BottomNav } from "../components/Layout/BottomNav.js";
import { PostCard, escapeHtml } from "../components/Post/PostCard.js";
import { EmptyState, ErrorState } from "../components/UI/EmptyState.js";
import { compact } from "../lib/formatters.js";
import { toast } from "../lib/toast.js";
import { userSnapshot } from "../state/user.js";
import { TOPICS } from "../lib/constants.js";
import { openModal, closeModal } from "../components/UI/Modal.js";

export const nav = "profile";

export async function render(root, params) {
  const me = userSnapshot();
  const userId = params.get("id") || me.id;
  const isMe = userId === me.id;

  let user;
  try {
    user = await db.getUser(userId);
  } catch (e) {
    root.innerHTML = `${TopBar()}<main class="view">${ErrorState({ message: e.message || "Profile not found." })}</main>${BottomNav(nav)}`;
    afterTopBar(root);
    return;
  }

  const posts = await db.getUserPosts(userId).catch(() => []);
  const topicLabels = (user.topics || []).map((t) => TOPICS.find((x) => x.id === t)).filter(Boolean);

  root.innerHTML = `
  ${TopBar()}
  <main class="view">
    <section class="panel rounded-2xl overflow-hidden mb-5">
      <div class="h-24" style="background:linear-gradient(135deg,var(--accent),var(--accent-2))"></div>
      <div class="px-5 pb-5 -mt-9">
        <img src="${user.avatar_url || "https://i.pravatar.cc/120"}" alt="" class="h-20 w-20 rounded-full object-cover mb-2" style="border:3px solid var(--card)" />
        <div class="flex items-start gap-2 flex-wrap">
          <div class="min-w-0">
            <h1 class="font-display text-xl truncate">${escapeHtml(user.display_name || user.username)}</h1>
            <p class="muted text-sm">@${escapeHtml(user.username || "")}</p>
          </div>
          <div class="ml-auto flex gap-2">
            ${isMe
              ? `<button class="btn-ghost !py-1.5 text-xs" id="editProfileBtn">Edit profile</button>`
              : `<button class="btn-ghost !py-1.5 text-xs" data-action="post-menu" data-user="${user.id}" data-post="">⋯</button>
                 <button class="btn-ghost !py-1.5 text-xs" id="messageBtn">Message</button>
                 <button class="btn-primary !py-1.5 text-xs" id="followBtn">${user.is_following ? "Following ✓" : "Follow"}</button>`}
          </div>
        </div>
        ${user.bio ? `<p class="text-sm mt-2.5 whitespace-pre-wrap">${escapeHtml(user.bio)}</p>` : ""}
        ${topicLabels.length ? `<div class="flex flex-wrap gap-1.5 mt-3">${topicLabels.map((t) => `<span class="mood-chip">${t.emoji} ${t.label}</span>`).join("")}</div>` : ""}
        <div class="grid grid-cols-3 gap-2 mt-4 text-center">
          <div class="rounded-xl py-2.5" style="background:var(--card-2)"><strong class="block font-display">${compact(user.posts ?? posts.length)}</strong><small class="muted text-xs">Vibes</small></div>
          <div class="rounded-xl py-2.5" style="background:var(--card-2)"><strong class="block font-display">${compact(user.followers || 0)}</strong><small class="muted text-xs">Followers</small></div>
          <div class="rounded-xl py-2.5" style="background:var(--card-2)"><strong class="block font-display">${compact(user.following || 0)}</strong><small class="muted text-xs">Following</small></div>
        </div>
      </div>
    </section>
    <h2 class="font-display text-sm font-bold tracking-widest muted mb-3">${isMe ? "YOUR VIBES — THEY LIVE HERE FOREVER" : "VIBES"}</h2>
    <div id="profilePosts">
      ${posts.length ? posts.map((p) => PostCard(p, { showMenu: isMe })).join("")
        : EmptyState({ icon: "🪄", title: isMe ? "No vibes yet" : "Quiet profile", body: isMe ? "Your vibes never expire here — but you have not posted one yet." : "This person has not posted yet." })}
    </div>
  </main>
  ${BottomNav(nav)}`;
  afterTopBar(root);

  const followBtn = root.querySelector("#followBtn");
  if (followBtn) {
    followBtn.addEventListener("click", async () => {
      try {
        const result = await db.toggleFollow(userId);
        followBtn.textContent = result.following ? "Following ✓" : "Follow";
        toast(result.following ? "Following" : "Unfollowed");
      } catch (e) {
        toast("Could not update follow.", true);
      }
    });
  }

  const messageBtn = root.querySelector("#messageBtn");
  if (messageBtn) {
    messageBtn.addEventListener("click", async () => {
      try {
        const conversationId = await db.openConversation(userId);
        location.hash = `#/chat/${conversationId}`;
      } catch (e) {
        toast("Could not open chat.", true);
      }
    });
  }

  const editBtn = root.querySelector("#editProfileBtn");
  if (editBtn) {
    editBtn.addEventListener("click", () => {
      const card = openModal(`
        <h2 class="font-display text-xl mb-4">Edit profile</h2>
        <div class="flex flex-col gap-3">
          <input class="input" id="eName" value="${escapeHtml(user.display_name || "")}" placeholder="Display name" />
          <textarea class="input min-h-[90px]" id="eBio" placeholder="Tell people your vibe…">${escapeHtml(user.bio || "")}</textarea>
          <div class="flex gap-2 justify-end"><button class="btn-ghost" id="eCancel">Cancel</button><button class="btn-primary" id="eSave">Save</button></div>
        </div>`);
      card.querySelector("#eCancel").onclick = closeModal;
      card.querySelector("#eSave").onclick = async () => {
        const display_name = card.querySelector("#eName").value.trim();
        const bio = card.querySelector("#eBio").value.trim();
        try {
          const result = await db.updateProfile({ display_name, bio });
          const { setUser } = await import("../state/user.js");
          setUser(result.user);
          closeModal();
          toast("Profile updated ✨");
          render(root, params);
        } catch (e) {
          toast("Could not save profile.", true);
        }
      };
    });
  }
}
