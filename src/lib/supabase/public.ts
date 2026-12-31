import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";

let cachedPublicClient: ReturnType<typeof createSupabaseClient<Database>> | null =
  null;

/**
 * Cookie-free public Supabase client for read-only, cacheable catalog queries
 * (safe inside Next.js 16 "use cache" scopes without touching request cookies).
 */
export function createPublicClient() {
  if (!cachedPublicClient) {
    cachedPublicClient = createSupabaseClient<Database>(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
          detectSessionInUrl: false,
        },
      }
    );
  }
  return cachedPublicClient;
}
