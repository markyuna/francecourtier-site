import {createClient, type SupabaseClient} from "@supabase/supabase-js";

let client: SupabaseClient | undefined;

/**
 * Server-only Supabase client using the secret key (bypasses RLS).
 * Created on first use rather than at import time, so `next build`
 * doesn't need the Supabase env vars to collect route config.
 */
export function getSupabaseAdmin(): SupabaseClient {
  if (client) return client;

  const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;
  if (!url || !secretKey) {
    throw new Error("SUPABASE_URL et SUPABASE_SECRET_KEY doivent être définies.");
  }

  client = createClient(url, secretKey, {
    auth: {persistSession: false, autoRefreshToken: false},
  });
  return client;
}
