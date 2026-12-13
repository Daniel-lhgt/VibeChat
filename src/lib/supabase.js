import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const hasSupabase = Boolean(
  url && anonKey && !String(url).includes("YOUR_PROJECT") && !String(anonKey).includes("YOUR_")
);

export const supabase = hasSupabase ? createClient(url, anonKey) : null;
