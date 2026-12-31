import { RotateCcw, Users, Utensils, X } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { Avatar } from "@/components/avatar";
import { CuratorBadge } from "@/components/curator-badge";
import { EntryCard } from "@/components/entry-card";
import { FollowButton } from "@/components/follow-button";
import { HorizontalPillRail } from "@/components/horizontal-pill-rail";
import { getAuthSession } from "@/lib/auth";
import { assignUniqueImagesForCities } from "@/lib/editorial-images";
import { MAJOR_CITIES } from "@/lib/external-places";
import {
  getCachedCityDirectory,
  getCachedPublicRecentEntries,
} from "@/lib/public-data";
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
    minRating?: string | string[];
    reviewed?: string | string[];
    photos?: string | string[];
    revisits?: string | string[];
  }>;
};

async function CommunityContent({ searchParams }: CommunityPageProps) {
  const resolved = await searchParams;
  const rawCity = Array.isArray(resolved.city) ? resolved.city[0] : resolved.city;
  const rawSort = Array.isArray(resolved.sort) ? resolved.sort[0] : resolved.sort;
  const rawMinRating = Array.isArray(resolved.minRating)
    ? resolved.minRating[0]
    : resolved.minRating;
  const rawReviewed = Array.isArray(resolved.reviewed)
    ? resolved.reviewed[0]
    : resolved.reviewed;
  const rawPhotos = Array.isArray(resolved.photos)
    ? resolved.photos[0]
    : resolved.photos;
  const rawRevisits = Array.isArray(resolved.revisits)
    ? resolved.revisits[0]
    : resolved.revisits;

  const activeCity = rawCity?.trim() || "All";
  const sortMode: "recent" | "popular" | "rating" =
    rawSort === "popular" || rawSort === "rating" ? rawSort : "recent";
  const minRating = rawMinRating?.trim() || "";
  const minRatingNum = minRating ? Number.parseFloat(minRating) : null;
  const reviewedOnly = rawReviewed === "1";
  const photosOnly = rawPhotos === "1";
  const revisitsOnly = rawRevisits === "1";

  const supabase = await createClient();
  const [{ userId }, allItems, cityDir, membersRes] = await Promise.all([
    getAuthSession(),
    getCachedPublicRecentEntries(48),
    getCachedCityDirectory(),
    supabase
      .from("profiles")
      .select("id, username, display_name, city, avatar_url, curator_badge")
      .order("created_at", { ascending: false })
      .limit(6),
  ]);

  const entryIds = allItems.map((i) => i.id);
  const [viewerFollowsRes, likesRes] = await Promise.all([
    userId
      ? supabase
          .from("follows")
          .select("following_id")
          .eq("follower_id", userId)
          .limit(200)
      : Promise.resolve({ data: [] }),
    entryIds.length > 0
      ? supabase
          .from("entry_likes")
          .select("entry_id, user_id")
          .in("entry_id", entryIds)
      : Promise.resolve({ data: [] }),
  ]);

  const viewerFollowingSet = new Set(
    (viewerFollowsRes.data ?? []).map((r) => r.following_id)
  );
  const cityCounts = new Map<string, number>(Object.entries(cityDir.cityCounts));

  const likeCounts = new Map<string, number>();
  const likedSet = new Set<string>();
  for (const row of likesRes.data ?? []) {
    likeCounts.set(row.entry_id, (likeCounts.get(row.entry_id) ?? 0) + 1);
    if (userId && row.user_id === userId) likedSet.add(row.entry_id);
  }

  let filtered = allItems.filter((item) => {
    if (
      activeCity !== "All" &&
      item.food?.place?.city?.toLowerCase() !== activeCity.toLowerCase()
    ) {
      return false;
    }
    if (
      minRatingNum !== null &&
      Number.isFinite(minRatingNum) &&
      Number(item.rating ?? 0) < minRatingNum
    ) {
      return false;
    }
    if (reviewedOnly && !(item.review && item.review.trim().length > 0)) {
      return false;
    }
    if (photosOnly && !item.food?.photo_url) {
      return false;
    }
    if (revisitsOnly && !item.is_revisit) {
      return false;
    }
    return true;
  });

  if (sortMode === "popular") {
    filtered = [...filtered].sort((a, b) => {
      const diff = (likeCounts.get(b.id) ?? 0) - (likeCounts.get(a.id) ?? 0);
      if (diff !== 0) return diff;
      return b.created_at.localeCompare(a.created_at);
    });
  } else if (sortMode === "rating") {
    filtered = [...filtered].sort((a, b) => {
      const diff = Number(b.rating ?? 0) - Number(a.rating ?? 0);
      if (diff !== 0) return diff;
      return b.created_at.localeCompare(a.created_at);
    });
  }

  const members = membersRes.data ?? [];

  const buildHref = (overrides: {
    city?: string;
    sort?: string;
    minRating?: string;
    reviewed?: boolean;
    photos?: boolean;
    revisits?: boolean;
  }) => {
    const nextCity = overrides.city ?? activeCity;
    const nextSort = overrides.sort ?? sortMode;
    const nextMinRating = overrides.minRating ?? minRating;
    const nextReviewed = overrides.reviewed ?? reviewedOnly;
    const nextPhotos = overrides.photos ?? photosOnly;
    const nextRevisits = overrides.revisits ?? revisitsOnly;
    const params = new URLSearchParams();
    if (nextCity !== "All") params.set("city", nextCity);
    if (nextSort !== "recent") params.set("sort", nextSort);
    if (nextMinRating) params.set("minRating", nextMinRating);
    if (nextReviewed) params.set("reviewed", "1");
    if (nextPhotos) params.set("photos", "1");
    if (nextRevisits) params.set("revisits", "1");
    const qs = params.toString();
    return qs ? `/community?${qs}` : "/community";
  };

  const hasActiveFilters =
    activeCity !== "All" ||
    sortMode !== "recent" ||
    Boolean(minRating) ||
    reviewedOnly ||
    photosOnly ||
    revisitsOnly;

  const citySpotlightImages = assignUniqueImagesForCities([...MAJOR_CITIES]);

  return (
    <div className="space-y-8">
      {/* City Spotlights — mini photo banners */}
      <section className="space-y-3">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">
          City Spotlights
        </h2>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-5">
          {MAJOR_CITIES.map((city) => {
            const img = citySpotlightImages.get(city) ?? {
              src: "/images/food/hyderabadi-biryani.webp",
              alt: city,
            };
            return (
              <Link
                key={city}
                href={`/explore?city=${encodeURIComponent(city)}`}
                className="group relative h-24 overflow-hidden rounded-xl border border-border bg-surface-muted transition-colors hover:border-border-strong"
              >
                <Image
                  src={img.src}
                  alt={img.alt}
                  fill
                  quality={82}
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 12vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.05]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent"
                />
                <div className="absolute inset-x-0 bottom-0 p-2 text-[#FFFDF9]">
                  <p className="truncate font-display text-xs font-semibold leading-tight">
                    {city}
                  </p>
                  <p className="text-[10px] text-white/80">
                    {cityCounts.get(city) ?? 0} spots
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <div className="grid gap-8 lg:grid-cols-[1fr_280px]">
        {/* Activity stream */}
        <section className="min-w-0 space-y-4">
          <div className="space-y-3 rounded-2xl border border-border bg-surface p-3.5 sm:p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div
                role="group"
                aria-label="Sort activity"
                className="inline-flex w-fit flex-wrap items-center rounded-full border border-border bg-surface-muted p-0.5"
              >
                {(
                  [
                    { id: "recent", label: "Recent" },
                    { id: "popular", label: "Most liked" },
                    { id: "rating", label: "Highest rated" },
                  ] as const
                ).map((mode) => (
                  <Link
                    key={mode.id}
                    href={buildHref({ sort: mode.id })}
                    aria-current={sortMode === mode.id ? "true" : undefined}
                    className={`inline-flex min-h-11 items-center rounded-full px-3.5 text-xs font-medium whitespace-nowrap transition-colors sm:min-h-8 sm:px-3 ${
                      sortMode === mode.id
                        ? "bg-surface text-foreground ring-1 ring-border"
                        : "text-muted hover:text-foreground"
                    }`}
                  >
                    {mode.label}
                  </Link>
                ))}
              </div>

              {hasActiveFilters && (
                <Link
                  href="/community"
                  className="inline-flex min-h-11 items-center gap-1 rounded-full border border-border bg-background px-3 text-xs font-medium text-muted hover:border-border-strong hover:text-foreground sm:min-h-8"
                >
                  <X className="h-3 w-3" aria-hidden="true" />
                  Clear filters
                </Link>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { value: "", label: "All ratings" },
                  { value: "4.5", label: "4.5★+" },
                  { value: "4.0", label: "4.0★+" },
                  { value: "3.0", label: "3.0★+" },
                ] as const
              ).map((opt) => (
                <Link
                  key={opt.value || "all"}
                  href={buildHref({ minRating: opt.value })}
                  aria-current={minRating === opt.value ? "true" : undefined}
                  className={`inline-flex min-h-11 items-center rounded-full border px-3 text-xs font-medium whitespace-nowrap transition-colors sm:min-h-8 ${
                    minRating === opt.value
                      ? "border-accent/40 bg-accent-soft text-accent-soft-fg"
                      : "border-border bg-background text-muted hover:text-foreground"
                  }`}
                >
                  {opt.label}
                </Link>
              ))}

              <Link
                href={buildHref({ reviewed: !reviewedOnly })}
                aria-current={reviewedOnly ? "true" : undefined}
                className={`inline-flex min-h-11 items-center rounded-full border px-3 text-xs font-medium whitespace-nowrap transition-colors sm:min-h-8 ${
                  reviewedOnly
                    ? "border-accent/40 bg-accent-soft text-accent-soft-fg"
                    : "border-border bg-background text-muted hover:text-foreground"
                }`}
              >
                With review
              </Link>

              <Link
                href={buildHref({ photos: !photosOnly })}
                aria-current={photosOnly ? "true" : undefined}
                className={`inline-flex min-h-11 items-center rounded-full border px-3 text-xs font-medium whitespace-nowrap transition-colors sm:min-h-8 ${
                  photosOnly
                    ? "border-accent/40 bg-accent-soft text-accent-soft-fg"
                    : "border-border bg-background text-muted hover:text-foreground"
                }`}
              >
                With photo
              </Link>

              <Link
                href={buildHref({ revisits: !revisitsOnly })}
                aria-current={revisitsOnly ? "true" : undefined}
                className={`inline-flex min-h-11 items-center gap-1 rounded-full border px-3 text-xs font-medium whitespace-nowrap transition-colors sm:min-h-8 ${
                  revisitsOnly
                    ? "border-accent/40 bg-accent-soft text-accent-soft-fg"
                    : "border-border bg-background text-muted hover:text-foreground"
                }`}
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                Revisits only
              </Link>
            </div>

            <HorizontalPillRail
              as="nav"
              ariaLabel="Filter community by city"
              fadeSurface="surface"
              className="border-t border-border pt-3"
              innerClassName="gap-1.5"
            >
              {["All", ...MAJOR_CITIES].map((city) => {
                const isActive =
                  activeCity.toLowerCase() === city.toLowerCase();
                return (
                  <Link
                    key={city}
                    href={buildHref({ city })}
                    aria-current={isActive ? "true" : undefined}
                    className={`inline-flex min-h-11 shrink-0 items-center rounded-full border px-3 text-xs font-medium whitespace-nowrap transition-colors sm:min-h-8 ${
                      isActive
                        ? "border-accent/40 bg-accent-soft text-accent-soft-fg"
                        : "border-border bg-background text-muted hover:text-foreground"
                    }`}
                  >
                    {city}
                  </Link>
                );
              })}
            </HorizontalPillRail>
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
