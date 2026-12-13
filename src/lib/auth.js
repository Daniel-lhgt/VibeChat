import { db } from "./db.js";
import { hasSupabase } from "./supabase.js";

export { hasSupabase };

export async function getSession() {
  return db.getSession();
}

export async function sendOtp(email) {
  return db.sendOtp(email);
}

export async function verifyOtp(email, code) {
  return db.verifyOtp(email, code);
}

export async function signUp(payload) {
  return db.signUp(payload);
}

export async function signInWithGoogle() {
  return db.signInWithGoogle();
}

export async function signOut() {
  await db.signOut();
}

export async function updateProfile(patch) {
  return db.updateProfile(patch);
}

export async function completeOnboarding(topics) {
  return db.completeOnboarding(topics);
}
