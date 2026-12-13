import { db } from "../lib/db.js";
import { TopBar, afterTopBar } from "../components/Layout/TopBar.js";
import { BottomNav } from "../components/Layout/BottomNav.js";
import { PostCard } from "../components/Post/PostCard.js";
import { CommentItem } from "../components/Post/CommentItem.js";
import { ErrorState } from "../components/UI/EmptyState.js";
import { FeedSkeleton } from "../components/UI/Skeleton.js";
import { toast } from "../lib/toast.js";

export const nav = "home";

export async function render(root, params) {
  root.innerHTML = `
  ${TopBar()}
  <main class="view" id="detailArea">${FeedSkeleton()}</main>
  ${BottomNav(nav)}`;
  afterTopBar(root);
  const area = root.querySelector("#detailArea");
  const postId = params.get("id");

  let post;
  try {
    post = await db.getPost(postId);
  } catch (e) {
    area.innerHTML = ErrorState({ message: e.message || "This vibe does not exist." });
    return;
  }

  const comments = await db.getComments(postId).catch(() => []);
  area.innerHTML = `
  <a href="#/home" class="muted text-sm no-underline mb-3 inline-block">← Back to feed</a>
  <div id="postHolder">${PostCard(post)}</div>
  <section class="panel rounded-2xl p-4 mt-4">
    <h2 class="font-display text-sm font-bold tracking-widest muted mb-1">COMMENTS · ${comments.length}</h2>
    <div id="commentList">${comments.length ? comments.map(CommentItem).join("") : `<p class="muted text-sm py-4 text-center">No comments yet. Start the conversation 💬</p>`}</div>
    <form id="commentForm" class="flex gap-2 mt-2" novalidate>
      <input class="input" id="commentInput" placeholder="Add a comment…" autocomplete="off" />
      <button class="btn-primary" type="submit">Send</button>
    </form>
  </section>`;

  root.querySelector("#commentForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const input = root.querySelector("#commentInput");
    const content = input.value.trim();
    if (!content) return toast("Write something first.", true);
    input.value = "";
    try {
      const comment = await db.addComment(postId, content);
      const list = root.querySelector("#commentList");
      if (list.querySelector("p")) list.innerHTML = "";
      list.insertAdjacentHTML("beforeend", CommentItem(comment));
      const card = root.querySelector(`[data-post="${postId}"]`);
      if (card) {
        card.querySelectorAll('a[href="#/post/' + postId + '"] b').forEach((b) => {
          b.textContent = String(Number(b.textContent) + 1);
        });
      }
    } catch (error) {
      toast(error.message || "Could not comment.", true);
    }
  });
}
