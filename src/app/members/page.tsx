import { MapPin, Search, Users } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Avatar } from "@/components/avatar";
import { CuratorBadge } from "@/components/curator-badge";
import { FollowButton } from "@/components/follow-button";
import { HorizontalPillRail } from "@/components/horizontal-pill-rail";
import { getAuthSession } from "@/lib/auth";
import { MAJOR_CITIES } from "@/lib/external-places";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Members",
  description: "Discover and follow food diary members across India.",
};

type MembersPageProps = {
  searchParams: Promise<{
    q?: string | string[];
    city?: string | string[];
  }>;
};

async function MembersContent({ searchParams }: MembersPageProps) {
  const resolved = await searchParams;
  const rawQ = Array.isArray(resolved.q) ? resolved.q[0] : resolved.q;
  const rawCity = Array.isArray(resolved.city) ? resolved.city[0] : resolved.city;
  const queryText = rawQ?.trim() ?? "";
  const sanitized = queryText
    .replace(/[%,()\\*]/g, " ")
    .replace(/^@/, "")
    .trim();
  const activeCity = rawCity?.trim() || "All";

  const supabase = await createClient();

  let profileQuery = supabase
    .from("profiles")
    .select("id, username, display_name, bio, city, avatar_url, curator_badge")
    .order("created_at", { ascending: false })
    .limit(36);

  if (sanitized) {
    profileQuery = profileQuery.or(
      `username.ilike.%${sanitized}%,display_name.ilike.%${sanitized}%`
    );
  }
  if (activeCity !== "All") {
    profileQuery = profileQuery.ilike("city", activeCity);
  }

  const [{ userId }, { data: profiles }] = await Promise.all([
    getAuthSession(),
    profileQuery,
  ]);

  const memberIds = (profiles ?? []).map((p) => p.id);
  const [viewerFollowsRes, viewerFollowersRes, entriesRes, followersRes] =
    await Promise.all([
      userId
        ? supabase
            .from("follows")
            .select("following_id")
            .eq("follower_id", userId)
            .limit(200)
        : Promise.resolve({ data: [] }),
      userId
        ? supabase
            .from("follows")
            .select("follower_id")
            .eq("following_id", userId)
            .limit(200)
        : Promise.resolve({ data: [] }),
      memberIds.length > 0
        ? supabase
            .from("entries")
            .select("user_id")
            .eq("mode", "food")
            .in("user_id", memberIds)
            .limit(500)
        : Promise.resolve({ data: [] }),
      memberIds.length > 0
        ? supabase
            .from("follows")
            .select("following_id")
            .in("following_id", memberIds)
            .limit(500)
        : Promise.resolve({ data: [] }),
    ]);

  const dishCounts = new Map<string, number>();
  for (const r of entriesRes.data ?? []) {
    dishCounts.set(r.user_id, (dishCounts.get(r.user_id) ?? 0) + 1);
  }

  const followerCounts = new Map<string, number>();
  for (const r of followersRes.data ?? []) {
    followerCounts.set(
      r.following_id,
      (followerCounts.get(r.following_id) ?? 0) + 1
    );
  }

  const viewerFollowingSet = new Set(
    (viewerFollowsRes.data ?? []).map((r) => r.following_id)
  );
  const viewerFollowerSet = new Set(
    (viewerFollowersRes.data ?? []).map((r) => r.follower_id)
  );

  return (
    <div className="space-y-6">
      <form
        method="GET"
        action="/members"
        className="flex flex-col gap-2 sm:flex-row"
      >
        <div className="flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-xl border border-border-strong bg-surface px-3.5 focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/20">
          <Search
            className="h-4 w-4 shrink-0 text-muted"
            aria-hidden="true"
          />
          <input
            id="members-search"
            name="q"
            type="search"
            defaultValue={queryText}
            placeholder="Search by name or @username..."
            aria-label="Search members"
            className="min-h-11 w-full bg-transparent text-sm text-foreground placeholder:text-muted focus:outline-none"
          />
        </div>
        {activeCity !== "All" && (
          <input type="hidden" name="city" value={activeCity} />
        )}
        <button
          type="submit"
          className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl bg-accent px-5 text-sm font-medium text-accent-fg hover:bg-accent-hover"
        >
          Search
        </button>
      </form>

      <HorizontalPillRail
        as="nav"
        ariaLabel="Filter members by city"
        fadeSurface="background"
      >
        {["All", ...MAJOR_CITIES].map((city) => {
          const isActive = activeCity.toLowerCase() === city.toLowerCase();
          const params = new URLSearchParams();
          if (queryText) params.set("q", queryText);
          if (city !== "All") params.set("city", city);
          const qs = params.toString();
          return (
            <Link
              key={city}
              href={qs ? `/members?${qs}` : "/members"}
              aria-current={isActive ? "true" : undefined}
              className={`inline-flex min-h-11 shrink-0 items-center rounded-full border px-3.5 text-xs font-medium whitespace-nowrap transition-colors sm:min-h-8 ${
                isActive
                  ? "border-accent/40 bg-accent-soft text-accent-soft-fg"
                  : "border-border bg-surface text-muted hover:text-foreground"
              }`}
            >
              {city === "All" ? "All cities" : city}
            </Link>
          );
        })}
      </HorizontalPillRail>

      {(profiles ?? []).length === 0 ? (
        <div className="rounded-2xl border border-border bg-surface px-6 py-12 text-center">
          <Users
            className="mx-auto mb-3 h-5 w-5 text-muted"
            aria-hidden="true"
          />
          <p className="text-sm font-medium text-foreground">
            No members found
          </p>
          <p className="mt-1 text-xs text-muted">
            {queryText || activeCity !== "All"
              ? "Try clearing your search or city filter."
              : "Create an account to be the first member on Slateline."}
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {(profiles ?? []).map((person) => {
            const displayName = person.display_name || person.username;
            const isMutual =
              viewerFollowingSet.has(person.id) &&
              viewerFollowerSet.has(person.id);

            return (
              <div
                key={person.id}
                className="flex flex-col justify-between gap-3 rounded-xl border border-border bg-surface p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <Link
                    href={`/u/${person.username}`}
                    className="group flex min-w-0 flex-1 items-start gap-3"
                  >
                    <Avatar
                      src={person.avatar_url}
                      name={displayName}
                      size="md"
                    />
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <p className="truncate text-sm font-semibold text-foreground group-hover:text-accent">
                          {displayName}
                        </p>
                        <CuratorBadge badge={person.curator_badge} compact />
                        {isMutual && (
                          <span className="shrink-0 rounded-full border border-accent/30 bg-accent-soft px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-accent-soft-fg">
                            Friend
                          </span>
                        )}
                      </div>
                      <p className="truncate font-mono text-xs text-muted">
                        @{person.username}
                      </p>
                      {person.city && (
                        <p className="flex items-center gap-1 text-xs text-muted">
                          <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                          <span className="truncate">{person.city}</span>
                        </p>
                      )}
                    </div>
                  </Link>

                  <FollowButton
                    targetUserId={person.id}
                    targetUsername={person.username}
                    initialIsFollowing={viewerFollowingSet.has(person.id)}
                    currentUserId={userId}
                    size="sm"
                  />
                </div>

                {person.bio && (
                  <p className="line-clamp-2 break-words text-xs text-muted">
                    {person.bio}
                  </p>
                )}

                <div className="flex items-center gap-3 border-t border-border pt-2.5 text-xs text-muted">
                  <span>
                    <strong className="font-semibold text-foreground">
                      {dishCounts.get(person.id) ?? 0}
                    </strong>{" "}
                    dishes
                  </span>
                  <span>
                    <strong className="font-semibold text-foreground">
                      {followerCounts.get(person.id) ?? 0}
                    </strong>{" "}
                    followers
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function MembersPage({ searchParams }: MembersPageProps) {
  return (
    <div className="space-y-8">
      <header className="space-y-1.5 border-b border-border pb-6">
        <h1 className="font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Members
        </h1>
        <p className="max-w-xl text-sm leading-relaxed text-muted sm:text-base">
          Find food lovers, follow friends, and build your personal diary feed.
        </p>
      </header>

      <Suspense
        fallback={
          <div className="h-64 rounded-2xl border border-border bg-surface" />
        }
      >
        <MembersContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
