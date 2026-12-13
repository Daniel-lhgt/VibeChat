import { hasSupabase, supabase } from "./supabase.js";

export function subscribeToMessages(conversationId, onMessage) {
  if (!hasSupabase) {
    const handler = () => onMessage();
    window.addEventListener("vibechat:db-change", handler);
    return () => window.removeEventListener("vibechat:db-change", handler);
  }
  const channel = supabase
    .channel(`messages:${conversationId}`)
    .on("postgres_changes", { event: "INSERT", schema: "public", table: "messages", filter: `conversation_id=eq.${conversationId}` }, () => onMessage())
    .subscribe();
  return () => { supabase.removeChannel(channel); };
}

export function subscribeToNotifications(onNotification) {
  if (!hasSupabase) {
    const handler = () => onNotification();
    window.addEventListener("vibechat:db-change", handler);
    return () => window.removeEventListener("vibechat:db-change", handler);
  }
  const channel = supabase
    .channel("notifications")
    .on("postgres_changes", { event: "INSERT", schema: "public", table: "notifications" }, (payload) => onNotification(payload.new))
    .subscribe();
  return () => { supabase.removeChannel(channel); };
}
