import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let cachedClient: SupabaseClient | undefined;

/**
 * Browser-only Supabase client for Realtime and client-side use.
 * Uses @supabase/supabase-js (not @supabase/ssr) to avoid Webpack interop
 * issues in client bundles. Server code must use lib/supabase/server.ts.
 */
export function createBrowserClient(): SupabaseClient {
  if (cachedClient) {
    return cachedClient;
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY"
    );
  }

  cachedClient = createClient(url, key);
  return cachedClient;
}
