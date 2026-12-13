import { persistentMap } from "@nanostores/persistent";

export const $user = persistentMap("user:", {
  id: "",
  email: "",
  username: "",
  display_name: "",
  avatar_url: "",
  bio: "",
  topics: "[]",
  onboarded: "false"
});

export function setUser(user) {
  if (!user) {
    $user.set({ id: "", email: "", username: "", display_name: "", avatar_url: "", bio: "", topics: "[]", onboarded: "false" });
    return;
  }
  $user.set({
    id: user.id || "",
    email: user.email || "",
    username: user.username || "",
    display_name: user.display_name || "",
    avatar_url: user.avatar_url || "",
    bio: user.bio || "",
    topics: JSON.stringify(user.topics || []),
    onboarded: String(Boolean(user.onboarded))
  });
}

export function userSnapshot() {
  const v = $user.get();
  return { ...v, topics: JSON.parse(v.topics || "[]"), onboarded: v.onboarded === "true", signedIn: Boolean(v.id) };
}
