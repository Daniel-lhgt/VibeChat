import { MAX_POST_CHARS, MAX_POSTS_PER_HOUR } from "./constants.js";

export function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? "" : "Enter a valid email address.";
}

export function validatePassword(password) {
  return password.length >= 8 ? "" : "Password must be at least 8 characters.";
}

export function validateUsername(username) {
  return /^[a-z0-9_]{3,20}$/.test(username)
    ? ""
    : "Username must be 3–20 characters: lowercase letters, numbers, underscores.";
}

export function validateDisplayName(name) {
  return name.trim().length >= 2 ? "" : "Enter your name (at least 2 characters).";
}

export function validatePost(text) {
  const t = text.trim();
  if (!t) return "Write something first.";
  if (t.length > MAX_POST_CHARS) return `Vibes are capped at ${MAX_POST_CHARS} characters.`;
  return "";
}

export function validateOtp(code) {
  return /^\d{6}$/.test(code) ? "" : "Enter the 6-digit code.";
}

export function validateTopics(topics) {
  return topics.length === 3 ? "" : "Pick exactly 3 topics to tune your feed.";
}

export function checkRateLimit(recentTimestamps) {
  const hourAgo = Date.now() - 60 * 60 * 1000;
  const recent = recentTimestamps.filter((t) => new Date(t).getTime() > hourAgo);
  return recent.length >= MAX_POSTS_PER_HOUR
    ? `Slow down — you can post ${MAX_POSTS_PER_HOUR} vibes per hour.`
    : "";
}
