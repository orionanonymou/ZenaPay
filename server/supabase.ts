import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { ENV } from "./_core/env";

let client: SupabaseClient | null = null;

/** Client strictement serveur : SUPABASE_KEY ne doit jamais être importée par Expo. */
export function getSupabase(): SupabaseClient {
  if (!ENV.supabaseUrl || !ENV.supabaseKey) {
    throw new Error("SUPABASE_NOT_CONFIGURED");
  }
  if (!client) {
    client = createClient(ENV.supabaseUrl, ENV.supabaseKey, {
      auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
    });
  }
  return client;
}
