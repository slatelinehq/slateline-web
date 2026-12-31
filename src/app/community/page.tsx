import { MapPin, Users, Utensils } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Avatar } from "@/components/avatar";
import { CuratorBadge } from "@/components/curator-badge";
import { EntryCard, type FoodFeedItem } from "@/components/entry-card";
import { FollowButton } from "@/components/follow-button";
import { getAuthSession } from "@/lib/auth";
import { MAJOR_CITIES } from "@/lib/external-places";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Community",
  description:
    "Live activity stream, top-liked dish reviews, active members, and city spotlights on Slateline.",
};

type CommunityPageProps = {
  searchParams: Promise<{
    city?: string | string[];
    sort?: string | string[];
  }>;
};

async function CommunityContent({ searchParams }: CommunityPageProps) {
  const resolved = await searchParams;
  const rawCity = Array.isArray(resolved.city) ? resolved.city[0] : resolved.city;
  const rawSort = Array.isArray(resolved.sort) ? resolved.sort[0] : resolved.sort;
  const activeCity = rawCity?.trim() || "All";
  const sortMode = rawSort === "popular" ? "popular" : "recent";

  const supabase = await createClient();
  const { userId } = await getAuthSession();

  const [entriesRes, membersRes, placesRes, viewerFollowsRes] =
    await Promise.all([
      supabase
        .from("entries")
        .select(
          `
          id,
          user_id,
          rating,
          review,
          logged_date,
          created_at,
          profiles!entries_user_id_fkey ( username, display_name, avatar_url, curator_badge ),
          food_entries (
            dish_name,
            price_inr,
            photo_url,
            tags,
            places ( id, name, area, city )
          )
        `
        )
        .eq("mode", "food")
        .order("logged_date", { ascending: false })
        .order("created_at", { ascending: false })
        .limit(50),
      supabase
        .from("profiles")
        .select("id, username, display_name, city, avatar_url, curator_badge")
        .order("created_at", { ascending: false })
        .limit(6),
      supabase.from("places").select("city").limit(500),
      userId
        ? supabase
            .from("follows")
            .select("following_id")
            .eq("follower_id", userId)
        : Promise.resolve({ data: [] }),
    ]);

  const viewerFollowingSet = new Set(
    (viewerFollowsRes.data ?? []).map((r) => r.following_id)
  );

  const cityCounts = new Map<string, number>();
  for (const row of placesRes.data ?? []) {
    const c = row.city?.trim();
    if (c) cityCounts.set(c, (cityCounts.get(c) ?? 0) + 1);
  }

  const allItems: FoodFeedItem[] = (entriesRes.data ?? []).map((row) => {
    const p = Array.isArray(row.profiles) ? row.profiles[0] : row.profiles;
    const food = Array.isArray(row.food_entries)
      ? row.food_entries[0]
      : row.food_entries;
    const place = food
      ? Array.isArray(food.places)
        ? food.places[0]
        : food.places
      : null;

    return {
      id: row.id,
      user_id: row.user_id,
      rating: row.rating,
      review: row.review,
      logged_date: row.logged_date,
      created_at: row.created_at,
      profile: p
        ? {
            username: p.username,
            display_name: p.display_name,
            avatar_url: p.avatar_url,
            curator_badge: p.curator_badge,
          }
        : null,
      food: food
        ? {
            dish_name: food.dish_name,
            price_inr: food.price_inr,
            photo_url: food.photo_url,
            tags: food.tags,
            place: place
              ? {
                  id: place.id,
                  name: place.name,
                  area: place.area,
                  city: place.city,
                }
              : null,
          }
        : null,
    };
  });

  const entryIds = allItems.map((i) => i.id);
  const { data: likesData } =
    entryIds.length > 0
      ? await supabase
          .from("entry_likes")
          .select("entry_id, user_id")
          .in("entry_id", entryIds)
      : { data: [] };

  const likeCounts = new Map<string, number>();
  const likedSet = new Set<string>();
  for (const row of likesData ?? []) {
    likeCounts.set(row.entry_id, (likeCounts.get(row.entry_id) ?? 0) + 1);
    if (userId && row.user_id === userId) likedSet.add(row.entry_id);
  }

  let filtered =
    activeCity === "All"
      ? allItems
      : allItems.filter(
          (i) => i.food?.place?.city?.toLowerCase() === activeCity.toLowerCase()
        );

  if (sortMode === "popular") {
    filtered = [...filtered].sort((a, b) => {
      const diff = (likeCounts.get(b.id) ?? 0) - (likeCounts.get(a.id) ?? 0);
      if (diff !== 0) return diff;
      return b.created_at.localeCompare(a.created_at);
    });
  }

  const members = membersRes.data ?? [];

  const buildHref = (city: string, sort: string) => {
    const params = new URLSearchParams();
    if (city !== "All") params.set("city", city);
    if (sort === "popular") params.set("sort", "popular");
    const qs = params.toString();
    return qs ? `/community?${qs}` : "/community";
  };

  return (
    <div className="space-y-8">
      {/* City Spotlights */}
      <section className="space-y-3">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">
          City Spotlights
        </h2>
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {MAJOR_CITIES.map((city) => (
            <Link
              key={city}
              href={`/explore?city=${encodeURIComponent(city)}`}
              className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border border-border bg-surface px-3.5 text-xs font-medium whitespace-nowrap text-foreground transition-colors hover:border-accent hover:text-accent sm:min-h-8"
            >
              <MapPin className="h-3 w-3 text-accent" aria-hidden="true" />
              <span>{city}</span>
              <span className="text-muted">({cityCounts.get(city) ?? 0})</span>
            </Link>
          ))}
        </div>
      </section>

      <div className="grid gap-8 lg:grid-cols-[1fr_280px]">
        {/* Activity stream */}
        <section className="min-w-0 space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div
              role="group"
              aria-label="Sort activity"
              className="inline-flex w-fit items-center rounded-full border border-border bg-surface-muted p-0.5"
            >
              {(["recent", "popular"] as const).map((mode) => (
                <Link
                  key={mode}
                  href={buildHref(activeCity, mode)}
                  aria-current={sortMode === mode ? "true" : undefined}
                  className={`inline-flex min-h-11 items-center rounded-full px-4 text-xs font-medium whitespace-nowrap transition-colors sm:min-h-8 sm:px-3.5 ${
                    sortMode === mode
                      ? "bg-surface text-foreground ring-1 ring-border"
                      : "text-muted hover:text-foreground"
                  }`}
                >
                  {mode === "recent" ? "Recent" : "Most liked"}
                </Link>
              ))}
            </div>

            <nav
              aria-label="Filter community by city"
              className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0"
            >
              {["All", ...MAJOR_CITIES].map((city) => {
                const isActive =
                  activeCity.toLowerCase() === city.toLowerCase();
                return (
                  <Link
                    key={city}
                    href={buildHref(city, sortMode)}
                    aria-current={isActive ? "true" : undefined}
                    className={`inline-flex min-h-11 shrink-0 items-center rounded-full border px-3 text-xs font-medium whitespace-nowrap transition-colors sm:min-h-8 ${
                      isActive
                        ? "border-accent/40 bg-accent-soft text-accent-soft-fg"
                        : "border-border bg-surface text-muted hover:text-foreground"
                    }`}
                  >
                    {city}
                  </Link>
                );
              })}
            </nav>
          </div>

          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-border bg-surface px-6 py-12 text-center">
              <Utensils
                className="mx-auto mb-3 h-5 w-5 text-muted"
                aria-hidden="true"
              />
              <p className="text-sm font-medium text-foreground">
                No community dish logs yet
              </p>
              <p className="mt-1 text-xs text-muted">
                Be the first to log a dish and spark the conversation.
              </p>
              <Link
                href="/log"
                className="mt-4 inline-flex min-h-11 items-center rounded-full bg-accent px-5 text-xs font-medium text-accent-fg hover:bg-accent-hover sm:min-h-9"
              >
                Log a dish
              </Link>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {filtered.map((entry) => (
                <EntryCard
                  key={entry.id}
                  entry={entry}
                  showAuthor
                  showSpot
                  currentUserId={userId}
                  likeCount={likeCounts.get(entry.id) ?? 0}
                  initialLiked={likedSet.has(entry.id)}
                  redirectPath="/community"
                />
              ))}
            </div>
          )}
        </section>

        {/* Active members sidebar */}
        <aside className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">
              Members
            </h2>
            <Link
              href="/members"
              className="text-xs font-medium text-accent hover:underline"
            >
              See all
            </Link>
          </div>

          {members.length === 0 ? (
            <div className="rounded-2xl border border-border bg-surface p-5 text-center text-xs text-muted">
              <Users
                className="mx-auto mb-2 h-5 w-5 text-muted"
                aria-hidden="true"
              />
              No members yet. Create an account to join!
            </div>
          ) : (
            <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-surface">
              {members.map((m) => (
                <li
                  key={m.id}
                  className="flex items-center justify-between gap-2 p-3.5"
                >
                  <Link
                    href={`/u/${m.username}`}
                    className="flex min-w-0 flex-1 items-center gap-2.5"
                  >
                    <Avatar
                      src={m.avatar_url}
                      name={m.display_name || m.username}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1">
                        <p className="truncate text-xs font-semibold text-foreground hover:text-accent">
                          {m.display_name || m.username}
                        </p>
                        <CuratorBadge badge={m.curator_badge} compact />
                      </div>
                      <p className="truncate font-mono text-[11px] text-muted">
                        @{m.username}
                      </p>
                    </div>
                  </Link>
                  <FollowButton
                    targetUserId={m.id}
                    targetUsername={m.username}
                    initialIsFollowing={viewerFollowingSet.has(m.id)}
                    currentUserId={userId}
                    size="sm"
                  />
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>
    </div>
  );
}

export default function CommunityPage({ searchParams }: CommunityPageProps) {
  return (
    <div className="space-y-8">
      <header className="space-y-1.5 border-b border-border pb-6">
        <h1 className="font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Community
        </h1>
        <p className="max-w-xl text-sm leading-relaxed text-muted sm:text-base">
          See what everyone across India is eating, reviewing, and recommending.
        </p>
      </header>

      <Suspense
        fallback={
          <div className="h-64 rounded-2xl border border-border bg-surface" />
        }
      >
        <CommunityContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
