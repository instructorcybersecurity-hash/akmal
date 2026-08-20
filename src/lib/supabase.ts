/// <reference types="vite/client" />
import { createClient, SupabaseClient } from "@supabase/supabase-js";

// Supabase Client Helper Configuration
// Full production Supabase client integration for client-side DB listeners and Auth

const env = (import.meta as any).env || {};

export const SUPABASE_URL = 
  env.VITE_SUPABASE_URL || 
  env.SUPABASE_URL || 
  "https://bpzhkaygdshhdpxrkdas.supabase.co";

export const SUPABASE_ANON_KEY = 
  env.VITE_SUPABASE_ANON_KEY || 
  env.VITE_SUPABASE_PUBLISHABLE_KEY || 
  env.SUPABASE_PUBLISHABLE_KEY || 
  env.SUPABASE_ANON_KEY || 
  "sb_publishable_fmZH5fH9jyEcBwx75QOK_Q_F4YrNc01";

export function isSupabaseConfigured(): boolean {
  return Boolean(
    SUPABASE_URL && 
    SUPABASE_ANON_KEY && 
    !SUPABASE_URL.includes("your-supabase-project")
  );
}

let supabaseInstance: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) {
    return null;
  }
  if (!supabaseInstance) {
    supabaseInstance = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    });
  }
  return supabaseInstance;
}

export const supabase = getSupabaseClient();
