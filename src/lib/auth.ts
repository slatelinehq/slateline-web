import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { Tables } from "@/types/database";

export type NavProfile = Pick<
  Tables<"profiles">,
  | "id"
  | "username"
  | "display_name"
  | "avatar_url"
  | "bio"
  | "city"
  | "diet_preference"
>;

export async function getAuthSession(): Promise<{
  userId: string | null;
  email: string | null;
  profile: NavProfile | null;
}> {
  // Opt into request-time rendering before @supabase/ssr reads Date.now() for JWT checks
  await connection();
  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const claims = claimsData?.claims;
  const userId = typeof claims?.sub === "string" ? claims.sub : null;

  if (!userId) {
    return { userId: null, email: null, profile: null };
  }

  const email = typeof claims?.email === "string" ? claims.email : null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, username, display_name, avatar_url, bio, city, diet_preference")
    .eq("id", userId)
    .maybeSingle();

  return {
    userId,
    email,
    profile: profile ?? null,
  };
}
