import { db } from "../lib/db.js";
import { TopBar, afterTopBar } from "../components/Layout/TopBar.js";
import { BottomNav } from "../components/Layout/BottomNav.js";
import { PostCard, escapeHtml } from "../components/Post/PostCard.js";
import { icon } from "../components/UI/Icon.js";
import { EmptyState, ErrorState } from "../components/UI/EmptyState.js";
import { compact } from "../lib/formatters.js";
import { validateUsername } from "../lib/validation.js";
import { uploadImage } from "../lib/storage.js";
import { toast } from "../lib/toast.js";
import { userSnapshot } from "../state/user.js";
import { hasSupabase } from "../lib/supabase.js";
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
        <span class="avatar-ring inline-block h-20 w-20 mb-2" style="border-color:var(--card)">
          <img src="${user.avatar_url || "https://i.pravatar.cc/120"}" alt="" style="border-width:3px" />
        </span>
        <div class="flex items-start gap-2 flex-wrap">
          <div class="min-w-0">
            <h1 class="font-display text-xl truncate">${escapeHtml(user.display_name || user.username)}</h1>
            <p class="muted text-sm">@${escapeHtml(user.username || "")}</p>
          </div>
          <div class="ml-auto flex gap-2">
            ${isMe
              ? `<button class="btn-ghost !py-1.5 text-xs inline-flex items-center gap-1.5" id="editProfileBtn">${icon("edit", { size: 14 })} Edit profile</button>`
              : `<button class="btn-ghost !py-1.5 text-xs" data-action="post-menu" data-user="${user.id}" data-post="" aria-label="More options">${icon("more-horizontal", { size: 16 })}</button>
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
        : EmptyState({ icon: "🦄", title: isMe ? "No vibes yet" : "Quiet profile", body: isMe ? "Your vibes never expire here — but you have not posted one yet." : "This person has not posted yet." })}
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
    editBtn.addEventListener("click", () => openEditProfile(root, params, user));
  }
}

function openEditProfile(root, params, user) {
  let avatarUrl = user.avatar_url || "";
  const card = openModal(`
    <h2 class="font-display text-xl mb-4">Edit profile</h2>
    <div class="flex flex-col gap-3">
      <div class="flex items-center gap-4">
        <span class="avatar-ring h-16 w-16 shrink-0"><img id="eAvatarPreview" src="${escapeHtml(avatarUrl || "https://i.pravatar.cc/120")}" alt="" /></span>
        <label class="btn-ghost cursor-pointer inline-flex items-center gap-2 text-xs">
          ${icon("camera", { size: 15 })} Change photo
          <input type="file" id="eAvatar" accept="image/*" class="hidden" />
        </label>
      </div>
      <div>
        <label class="muted text-xs font-semibold mb-1 block" for="eName">Display name</label>
        <input class="input" id="eName" value="${escapeHtml(user.display_name || "")}" placeholder="Your name" maxlength="40" />
      </div>
      <div>
        <label class="muted text-xs font-semibold mb-1 block" for="eUsername">Username</label>
        <input class="input" id="eUsername" value="${escapeHtml(user.username || "")}" placeholder="username" maxlength="20" autocomplete="off" spellcheck="false" />
        <p class="muted text-[11px] mt-1">3–20 characters: lowercase letters, numbers, underscores.</p>
      </div>
      <div>
        <label class="muted text-xs font-semibold mb-1 block" for="eBio">Bio</label>
        <textarea class="input min-h-[90px]" id="eBio" placeholder="Tell people your vibe…" maxlength="160">${escapeHtml(user.bio || "")}</textarea>
      </div>
      <div class="flex gap-2 justify-end"><button class="btn-ghost" id="eCancel">Cancel</button><button class="btn-primary" id="eSave">Save</button></div>
    </div>`);

  const fileInput = card.querySelector("#eAvatar");
  fileInput.addEventListener("change", async () => {
    const file = fileInput.files?.[0];
    if (!file) return;
    try {
      if (hasSupabase) {
        avatarUrl = await uploadImage("avatars", `${user.id}/avatar.jpg`, file);
      } else {
        avatarUrl = await fileToDataUrl(file);
      }
      card.querySelector("#eAvatarPreview").src = avatarUrl;
    } catch (e) {
      toast("Could not load that image.", true);
    }
  });

  card.querySelector("#eCancel").onclick = closeModal;
  card.querySelector("#eSave").onclick = async () => {
    const display_name = card.querySelector("#eName").value.trim();
    const username = card.querySelector("#eUsername").value.trim().toLowerCase();
    const bio = card.querySelector("#eBio").value.trim();
    if (display_name.length < 2) return toast("Enter a name (at least 2 characters).", true);
    if (username && username !== (user.username || "").toLowerCase()) {
      const invalid = validateUsername(username);
      if (invalid) return toast(invalid, true);
    }
    const patch = { display_name, bio, avatar_url: avatarUrl };
    if (username) patch.username = username;
    const saveBtn = card.querySelector("#eSave");
    saveBtn.disabled = true;
    try {
      const result = await db.updateProfile(patch);
      const { setUser } = await import("../state/user.js");
      setUser(result.user);
      closeModal();
      toast("Profile updated ✨");
      render(root, params);
    } catch (e) {
      toast(e.message || "Could not save profile.", true);
      saveBtn.disabled = false;
    }
  };
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
