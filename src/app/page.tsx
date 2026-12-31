import {
  ArrowRight,
  Bookmark,
  Flame,
  ListOrdered,
  MapPin,
  Plus,
  Search,
  Sparkles,
  Users,
  Utensils,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { Avatar } from "@/components/avatar";
import { CuratorBadge } from "@/components/curator-badge";
import { LikeButton } from "@/components/like-button";
import { StarDisplay } from "@/components/star-display";
import { WishlistButton } from "@/components/wishlist-button";
import { getAuthSession } from "@/lib/auth";
import { getCulinaryPosterClass } from "@/lib/culinary-tiles";
import {
  COMMUNITY_SHOWDOWNS,
  CURATED_CITY_GUIDES,
} from "@/lib/curated-guides";
import { MAJOR_CITIES } from "@/lib/external-places";
import { createClient } from "@/lib/supabase/server";
import { formatInr } from "@/lib/validators";

type HomePageProps = {
  searchParams: Promise<{
    city?: string | string[];
    feed?: string | string[];
  }>;
};

type NormalizedEntry = {
  id: string;
  user_id: string;
  rating: number | null;
  review: string | null;
  logged_date: string;
  created_at: string;
  profile: {
    username: string;
    display_name: string | null;
    avatar_url: string | null;
    curator_badge: string | null;
  } | null;
  food: {
    dish_name: string;
    price_inr: number | null;
    photo_url: string | null;
    place: {
      id: string;
      name: string;
      area: string | null;
      city: string;
    } | null;
  } | null;
};

function buildCityHref(city: string, feed?: "friends" | "me") {
  const params = new URLSearchParams();
  if (feed === "me") params.set("feed", "me");
  if (city !== "All") params.set("city", city);
  const qs = params.toString();
  return qs ? `/?${qs}` : "/";
}

function normalizeEntries(
  rawRows: Array<{
    id: string;
    user_id: string;
    rating: number | null;
    review: string | null;
    logged_date: string;
    created_at: string;
    profiles:
      | {
          username: string;
          display_name: string | null;
          avatar_url: string | null;
          curator_badge: string | null;
        }
      | Array<{
          username: string;
          display_name: string | null;
          avatar_url: string | null;
          curator_badge: string | null;
        }>
      | null;
    food_entries:
      | {
          dish_name: string;
          price_inr: number | null;
          photo_url: string | null;
          places:
            | { id: string; name: string; area: string | null; city: string }
            | Array<{ id: string; name: string; area: string | null; city: string }>
            | null;
        }
      | Array<{
          dish_name: string;
          price_inr: number | null;
          photo_url: string | null;
          places:
            | { id: string; name: string; area: string | null; city: string }
            | Array<{ id: string; name: string; area: string | null; city: string }>
            | null;
        }>
      | null;
  }>
): NormalizedEntry[] {
  return rawRows.map((row) => {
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
}

function PosterDishCard({
  entry,
  isMutualFriend = false,
}: {
  entry: NormalizedEntry;
  isMutualFriend?: boolean;
}) {
  const dishName = entry.food?.dish_name ?? "Dish";
  const place = entry.food?.place;
  const href = place ? `/spot/${place.id}` : "/";
  const hasPhoto = Boolean(entry.food?.photo_url);
  const posterTint = hasPhoto
    ? "bg-surface-muted"
    : getCulinaryPosterClass(`${dishName} ${place?.name ?? ""}`);

  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-border bg-surface transition-colors hover:border-border-strong">
      <Link href={href} className="group block">
        <div
          className={`relative aspect-[4/5] w-full overflow-hidden border-b border-border ${posterTint}`}
        >
          {hasPhoto ? (
            <Image
              src={entry.food!.photo_url!}
              alt={dishName}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 16vw"
              className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex h-full flex-col justify-between p-3.5">
              <div className="flex items-center justify-between gap-2">
                <Utensils className="h-4 w-4 opacity-70" aria-hidden="true" />
                {entry.food?.price_inr !== null &&
                  entry.food?.price_inr !== undefined && (
                    <span className="font-mono text-[10px] font-semibold opacity-80">
                      {formatInr(entry.food.price_inr)}
                    </span>
                  )}
              </div>
              <div className="space-y-1">
                <p className="line-clamp-3 font-display text-[15px] font-semibold leading-snug">
                  {dishName}
                </p>
                {place && (
                  <p className="line-clamp-1 text-[11px] font-medium opacity-75">
                    {place.name}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col gap-1.5 p-2.5">
        <Link href={href} className="min-w-0">
          <h3 className="truncate text-xs font-semibold text-foreground hover:text-accent">
            {dishName}
          </h3>
          {place && (
            <p className="truncate text-[11px] text-muted">{place.name}</p>
          )}
        </Link>

        {entry.rating !== null && (
          <StarDisplay
            rating={Number(entry.rating)}
            size="sm"
            idPrefix={`poster-${entry.id}`}
          />
        )}

        {entry.profile && (
          <div className="mt-auto flex items-center justify-between gap-1 pt-1">
            <Link
              href={`/u/${entry.profile.username}`}
              className="inline-flex min-w-0 items-center gap-1.5 text-[11px] text-muted hover:text-foreground"
            >
              <Avatar
                src={entry.profile.avatar_url}
                name={entry.profile.display_name || entry.profile.username}
                size="xs"
              />
              <span className="truncate">@{entry.profile.username}</span>
            </Link>
            {isMutualFriend && (
              <span className="shrink-0 rounded bg-accent-soft px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-accent-soft-fg">
                Friend
              </span>
            )}
          </div>
        )}
      </div>
    </article>
  );
}

async function PublicDiscoverySections({
  popularReviews,
  popularLists,
  entryLikeCounts,
  viewerLikedEntries,
  userId,
  dishWishlistMap,
}: {
  popularReviews: NormalizedEntry[];
  popularLists: Array<{
    id: string;
    title: string;
    slug: string;
    itemCount: number;
    likeCount: number;
    liked: boolean;
    author: {
      username: string;
      display_name: string | null;
      avatar_url: string | null;
      curator_badge: string | null;
    } | null;
  }>;
  entryLikeCounts: Map<string, number>;
  viewerLikedEntries: Set<string>;
  userId: string | null;
  dishWishlistMap: Map<string, string>;
}) {
  return (
    <>
      {/* Popular Reviews This Week */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-2 border-b border-border pb-2.5">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">
            Popular reviews this week
          </h2>
          <Link
            href="/community?sort=popular"
            className="text-xs font-medium text-muted hover:text-foreground"
          >
            More
          </Link>
        </div>

        {popularReviews.length === 0 ? (
          <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-border bg-surface p-6 text-center sm:flex-row sm:text-left">
            <div className="space-y-1">
              <p className="text-sm font-semibold text-foreground">
                Be the first to write a dish review
              </p>
              <p className="text-xs text-muted">
                Log what you ordered, rate it in half-stars, and help diners
                skip the duds.
              </p>
            </div>
            <Link
              href="/log"
              className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full bg-accent px-5 text-sm font-medium text-accent-fg hover:bg-accent-hover sm:min-h-9"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Write a review
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {popularReviews.map((entry) => {
              const place = entry.food?.place;
              const wishKey = place
                ? `${place.id}::${(entry.food?.dish_name ?? "").trim().toLowerCase()}`
                : "";
              return (
                <article
                  key={`rev-${entry.id}`}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-border bg-surface p-4 sm:p-5"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="truncate font-display text-base font-semibold text-foreground">
                          {entry.food?.dish_name}
                        </h3>
                        {place && (
                          <Link
                            href={`/spot/${place.id}`}
                            className="truncate text-xs text-muted hover:text-accent"
                          >
                            {place.name} · {place.city}
                          </Link>
                        )}
                      </div>
                      {entry.rating !== null && (
                        <StarDisplay
                          rating={Number(entry.rating)}
                          size="sm"
                          idPrefix={`home-rev-${entry.id}`}
                        />
                      )}
                    </div>

                    <p className="line-clamp-4 break-words text-sm leading-relaxed text-foreground/90">
                      {entry.review}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
                    {entry.profile && (
                      <div className="flex min-w-0 items-center gap-1.5">
                        <Link
                          href={`/u/${entry.profile.username}`}
                          className="inline-flex min-w-0 items-center gap-2 text-xs text-muted hover:text-foreground"
                        >
                          <Avatar
                            src={entry.profile.avatar_url}
                            name={
                              entry.profile.display_name || entry.profile.username
                            }
                            size="xs"
                          />
                          <span className="truncate font-medium text-foreground">
                            {entry.profile.display_name || entry.profile.username}
                          </span>
                        </Link>
                        <CuratorBadge
                          badge={entry.profile.curator_badge}
                          compact
                        />
                      </div>
                    )}

                    <div className="flex shrink-0 items-center gap-1.5">
                      <LikeButton
                        targetType="entry"
                        targetId={entry.id}
                        initialCount={entryLikeCounts.get(entry.id) ?? 0}
                        initialLiked={viewerLikedEntries.has(entry.id)}
                        currentUserId={userId}
                        redirectPath="/"
                      />
                      {place && entry.user_id !== userId && (
                        <WishlistButton
                          placeId={place.id}
                          dishName={entry.food?.dish_name ?? null}
                          priceInr={entry.food?.price_inr ?? null}
                          initialWishlistId={
                            dishWishlistMap.get(wishKey) ?? null
                          }
                          currentUserId={userId}
                          redirectPath="/"
                          variant="compact"
                        />
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Popular Lists & Curated City Guides */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-2 border-b border-border pb-2.5">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">
            Popular lists &amp; curated city guides
          </h2>
          <Link
            href="/lists"
            className="text-xs font-medium text-muted hover:text-foreground"
          >
            More
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          {popularLists.map((list) => (
            <article
              key={list.id}
              className="flex flex-col justify-between gap-3 rounded-xl border border-border bg-surface p-4"
            >
              <Link
                href={
                  list.author
                    ? `/u/${list.author.username}/list/${list.slug}`
                    : "/lists"
                }
                className="space-y-1.5"
              >
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-accent-soft-fg">
                  <ListOrdered className="h-3 w-3" aria-hidden="true" />
                  Ranked List
                </span>
                <h3 className="break-words text-sm font-semibold text-foreground hover:text-accent">
                  {list.title}
                </h3>
                <p className="text-xs text-muted">
                  {list.itemCount} {list.itemCount === 1 ? "dish" : "dishes"}
                </p>
              </Link>

              <div className="flex items-center justify-between gap-2 border-t border-border pt-2.5">
                {list.author && (
                  <div className="flex min-w-0 items-center gap-1.5">
                    <Link
                      href={`/u/${list.author.username}`}
                      className="inline-flex min-w-0 items-center gap-1.5 text-xs text-muted hover:text-foreground"
                    >
                      <Avatar
                        src={list.author.avatar_url}
                        name={list.author.display_name || list.author.username}
                        size="xs"
                      />
                      <span className="truncate">@{list.author.username}</span>
                    </Link>
                    <CuratorBadge badge={list.author.curator_badge} compact />
                  </div>
                )}
                <LikeButton
                  targetType="list"
                  targetId={list.id}
                  initialCount={list.likeCount}
                  initialLiked={list.liked}
                  currentUserId={userId}
                  redirectPath="/"
                />
              </div>
            </article>
          ))}

          {CURATED_CITY_GUIDES.slice(
            0,
            Math.max(0, 3 - popularLists.length) || 3
          ).map((guide) => (
            <Link
              key={guide.id}
              href={guide.href}
              className="flex flex-col justify-between gap-3 rounded-xl border border-border bg-surface p-4 transition-colors hover:border-border-strong"
            >
              <div className="space-y-1.5">
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-accent-soft-fg">
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  Curated · {guide.cityLabel}
                </span>
                <h3 className="text-sm font-semibold text-foreground">
                  {guide.title}
                </h3>
                <p className="text-xs leading-relaxed text-muted">
                  {guide.subtitle}
                </p>
              </div>
              <p className="truncate text-[11px] text-muted">
                {guide.spotsHint.join(" · ")}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Community Showdowns */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-2 border-b border-border pb-2.5">
          <h2 className="inline-flex items-center gap-1.5 text-sm font-semibold uppercase tracking-wider text-muted">
            <Flame className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            Community showdowns
          </h2>
          <Link
            href="/explore"
            className="text-xs font-medium text-muted hover:text-foreground"
          >
            Explore all
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          {COMMUNITY_SHOWDOWNS.map((item) => (
            <Link
              key={item.id}
              href={item.href}
              className="flex flex-col justify-between gap-3 rounded-xl border border-border bg-surface p-5 transition-colors hover:border-border-strong"
            >
              <div className="space-y-1.5">
                <span className="inline-block rounded-full border border-border bg-surface-muted px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted">
                  {item.tag}
                </span>
                <h3 className="text-base font-semibold tracking-tight text-foreground">
                  {item.title}
                </h3>
                <p className="text-xs leading-relaxed text-muted">
                  {item.description}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-accent">
                {item.ctaLabel}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}

async function HomeContent({ searchParams }: HomePageProps) {
  const resolved = await searchParams;
  const rawCity = Array.isArray(resolved.city) ? resolved.city[0] : resolved.city;
  const rawFeed = Array.isArray(resolved.feed) ? resolved.feed[0] : resolved.feed;
  const activeCity = rawCity?.trim() || "All";
  const includeSelf = rawFeed === "me";

  const supabase = await createClient();
  const { userId, profile } = await getAuthSession();

  // Shared public data queries
  const [entriesRes, placesRes, listsRes] = await Promise.all([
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
          places ( id, name, area, city )
        )
      `
      )
      .eq("mode", "food")
      .order("logged_date", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(48),
    (() => {
      let q = supabase
        .from("places")
        .select("id, name, area, city, cuisine")
        .order("city", { ascending: true })
        .order("name", { ascending: true })
        .limit(12);
      if (activeCity !== "All") q = q.ilike("city", activeCity);
      return q;
    })(),
    supabase
      .from("lists")
      .select(
        `
        id,
        title,
        slug,
        user_id,
        created_at,
        profiles!lists_user_id_fkey ( username, display_name, avatar_url, curator_badge ),
        list_items ( id )
      `
      )
      .eq("mode", "food")
      .order("created_at", { ascending: false })
      .limit(6),
  ]);

  const allEntries = normalizeEntries(entriesRes.data ?? []);
  const entryIds = allEntries.map((e) => e.id);
  const listIds = (listsRes.data ?? []).map((l) => l.id);

  const [entryLikesRes, listLikesRes] = await Promise.all([
    entryIds.length > 0
      ? supabase
          .from("entry_likes")
          .select("entry_id, user_id")
          .in("entry_id", entryIds)
      : Promise.resolve({ data: [] }),
    listIds.length > 0
      ? supabase
          .from("list_likes")
          .select("list_id, user_id")
          .in("list_id", listIds)
      : Promise.resolve({ data: [] }),
  ]);

  const entryLikeCounts = new Map<string, number>();
  const viewerLikedEntries = new Set<string>();
  for (const row of entryLikesRes.data ?? []) {
    entryLikeCounts.set(
      row.entry_id,
      (entryLikeCounts.get(row.entry_id) ?? 0) + 1
    );
    if (userId && row.user_id === userId) viewerLikedEntries.add(row.entry_id);
  }

  const listLikeCounts = new Map<string, number>();
  const viewerLikedLists = new Set<string>();
  for (const row of listLikesRes.data ?? []) {
    listLikeCounts.set(row.list_id, (listLikeCounts.get(row.list_id) ?? 0) + 1);
    if (userId && row.user_id === userId) viewerLikedLists.add(row.list_id);
  }

  const cityMatches = (entry: NormalizedEntry) =>
    activeCity === "All" ||
    entry.food?.place?.city?.toLowerCase() === activeCity.toLowerCase();

  const cityFilteredPublicEntries = allEntries.filter(cityMatches);

  // Prefer reviews from the last 14 days sorted by likes & recency; automatically
  // fall back to top-liked / most-recent written reviews overall so seeded curator
  // and community reviews always render cleanly.
  const reviewedEntries = cityFilteredPublicEntries.filter((e) =>
    Boolean(e.review && e.review.trim().length > 0)
  );
  const fourteenDaysAgo = new Date();
  fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 14);
  const cutoffIso = fourteenDaysAgo.toISOString().slice(0, 10);

  const byLikesThenRecency = (a: NormalizedEntry, b: NormalizedEntry) => {
    const diff =
      (entryLikeCounts.get(b.id) ?? 0) - (entryLikeCounts.get(a.id) ?? 0);
    if (diff !== 0) return diff;
    const dateDiff = b.logged_date.localeCompare(a.logged_date);
    if (dateDiff !== 0) return dateDiff;
    return b.created_at.localeCompare(a.created_at);
  };

  const recentWindowReviews = reviewedEntries
    .filter((e) => e.logged_date >= cutoffIso)
    .sort(byLikesThenRecency);

  const popularReviews: NormalizedEntry[] = [...recentWindowReviews];
  if (popularReviews.length < 4) {
    const seenIds = new Set(popularReviews.map((r) => r.id));
    const fallbackReviews = reviewedEntries
      .filter((e) => !seenIds.has(e.id))
      .sort(byLikesThenRecency);
    for (const review of fallbackReviews) {
      if (popularReviews.length >= 4) break;
      popularReviews.push(review);
    }
  }
  popularReviews.splice(4);

  const popularLists = (listsRes.data ?? [])
    .map((l) => {
      const p = Array.isArray(l.profiles) ? l.profiles[0] : l.profiles;
      return {
        id: l.id,
        title: l.title,
        slug: l.slug,
        itemCount: Array.isArray(l.list_items) ? l.list_items.length : 0,
        likeCount: listLikeCounts.get(l.id) ?? 0,
        liked: viewerLikedLists.has(l.id),
        author: p
          ? {
              username: p.username,
              display_name: p.display_name,
              avatar_url: p.avatar_url,
              curator_badge: p.curator_badge,
            }
          : null,
      };
    })
    .sort((a, b) => b.likeCount - a.likeCount)
    .slice(0, 3);

  const popularSpots = (placesRes.data ?? []).slice(0, 6);
  const cityPills = ["All", ...MAJOR_CITIES];

  // =========================================================================
  // LOGGED-OUT VIEW — STRICTLY PUBLIC DISCOVERY (ZERO FRIENDS SECTIONS)
  // =========================================================================
  if (!userId) {
    const popularLogs = [...cityFilteredPublicEntries]
      .sort((a, b) => {
        const likesDiff =
          (entryLikeCounts.get(b.id) ?? 0) - (entryLikeCounts.get(a.id) ?? 0);
        if (likesDiff !== 0) return likesDiff;
        const ratingDiff = Number(b.rating ?? 0) - Number(a.rating ?? 0);
        if (ratingDiff !== 0) return ratingDiff;
        return b.created_at.localeCompare(a.created_at);
      })
      .slice(0, 6);

    return (
      <div className="space-y-12">
        <section className="space-y-6 rounded-2xl border border-border bg-surface px-6 py-10 text-center sm:px-10 sm:py-14">
          <div className="space-y-3">
            <h1 className="mx-auto max-w-2xl font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl lg:text-[2.6rem]">
              Track dishes you&apos;ve eaten. Save local spots you love.
            </h1>
            <p className="mx-auto max-w-xl text-sm leading-relaxed text-muted sm:text-base">
              Discover what&apos;s worth ordering across 82 iconic restaurants
              and 1,000+ menu items in India.
            </p>
          </div>

          <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/login?mode=signup"
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-accent px-6 text-sm font-medium text-accent-fg transition-colors hover:bg-accent-hover sm:w-auto"
            >
              Create account
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/login"
              className="inline-flex min-h-11 w-full items-center justify-center rounded-full border border-border bg-background px-6 text-sm font-medium text-foreground transition-colors hover:border-border-strong sm:w-auto"
            >
              Sign in
            </Link>
          </div>

          <nav
            aria-label="Filter home by city"
            className="flex items-center justify-start gap-1.5 overflow-x-auto pt-2 sm:justify-center"
          >
            {cityPills.map((city) => {
              const isActive = activeCity.toLowerCase() === city.toLowerCase();
              return (
                <Link
                  key={city}
                  href={buildCityHref(city)}
                  aria-current={isActive ? "true" : undefined}
                  className={`inline-flex min-h-11 shrink-0 items-center rounded-full border px-3 text-xs font-medium whitespace-nowrap transition-colors sm:min-h-8 ${
                    isActive
                      ? "border-accent/40 bg-accent-soft text-accent-soft-fg"
                      : "border-border bg-background text-muted hover:text-foreground"
                  }`}
                >
                  {city === "All" ? "All cities" : city}
                </Link>
              );
            })}
          </nav>
        </section>

        {/* Popular Logs on Slateline (or Popular Spots to Explore if no logs) */}
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-2 border-b border-border pb-2.5">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">
              {popularLogs.length > 0
                ? "Popular logs on Slateline"
                : "Popular spots to explore"}
            </h2>
            <Link
              href="/community"
              className="text-xs font-medium text-muted hover:text-foreground"
            >
              All community logs
            </Link>
          </div>

          {popularLogs.length > 0 ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {popularLogs.map((entry) => (
                <PosterDishCard key={entry.id} entry={entry} />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {popularSpots.map((spot) => (
                <Link
                  key={spot.id}
                  href={`/spot/${spot.id}`}
                  className="group flex flex-col justify-between gap-3 rounded-xl border border-border bg-surface p-3.5 transition-colors hover:border-border-strong"
                >
                  <div className="space-y-1.5">
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-border bg-surface-muted text-accent">
                      <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-foreground group-hover:text-accent">
                      {spot.name}
                    </h3>
                    <p className="truncate text-[11px] text-muted">
                      {[spot.area, spot.city].filter(Boolean).join(", ")}
                    </p>
                  </div>
                  <span className="text-[11px] font-medium text-accent">
                    View menu →
                  </span>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Popular Spots Across India */}
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-2 border-b border-border pb-2.5">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">
              {activeCity === "All"
                ? "Popular spots across India"
                : `Popular spots in ${activeCity}`}
            </h2>
            <Link
              href={
                activeCity === "All"
                  ? "/explore"
                  : `/explore?city=${encodeURIComponent(activeCity)}`
              }
              className="text-xs font-medium text-muted hover:text-foreground"
            >
              Explore all spots
            </Link>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {popularSpots.map((spot) => (
              <Link
                key={`pub-spot-${spot.id}`}
                href={`/spot/${spot.id}`}
                className="flex flex-col justify-between gap-2 rounded-xl border border-border bg-surface p-4 transition-colors hover:border-border-strong"
              >
                <div className="min-w-0 space-y-1">
                  <h3 className="truncate text-sm font-semibold text-foreground">
                    {spot.name}
                  </h3>
                  <p className="flex items-center gap-1 truncate text-xs text-muted">
                    <MapPin
                      className="h-3.5 w-3.5 shrink-0 text-accent"
                      aria-hidden="true"
                    />
                    {[spot.area, spot.city].filter(Boolean).join(", ")}
                  </p>
                </div>
                <div className="flex items-center justify-between gap-2 pt-1 text-xs">
                  <span className="truncate text-muted">
                    {spot.cuisine || "Food spot"}
                  </span>
                  <span className="shrink-0 font-medium text-accent">
                    Menu &amp; logs →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        <PublicDiscoverySections
          popularReviews={popularReviews}
          popularLists={popularLists}
          entryLikeCounts={entryLikeCounts}
          viewerLikedEntries={viewerLikedEntries}
          userId={null}
          dishWishlistMap={new Map()}
        />
      </div>
    );
  }

  // =========================================================================
  // LOGGED-IN VIEW — PERSONALIZED FRIENDS + WISHLIST + PUBLIC DISCOVERY
  // =========================================================================
  const [{ data: followingRows }, { data: followerRows }, { data: wishlistRows }] =
    await Promise.all([
      supabase
        .from("follows")
        .select("following_id")
        .eq("follower_id", userId),
      supabase
        .from("follows")
        .select("follower_id")
        .eq("following_id", userId),
      supabase
        .from("wishlist_items")
        .select(
          `
          id,
          place_id,
          dish_name,
          price_inr,
          places ( id, name, area, city )
        `
        )
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(50),
    ]);

  const followedIds = (followingRows ?? []).map((r) => r.following_id);
  const followerSet = new Set((followerRows ?? []).map((r) => r.follower_id));
  const mutualFriendSet = new Set<string>(
    followedIds.filter((id) => followerSet.has(id))
  );

  const dishWishlistMap = new Map<string, string>();
  for (const row of wishlistRows ?? []) {
    const key = `${row.place_id}::${(row.dish_name ?? "").trim().toLowerCase()}`;
    dishWishlistMap.set(key, row.id);
  }

  const friendAllowed = new Set<string>(
    includeSelf ? [userId, ...followedIds] : followedIds
  );
  const friendEntries = allEntries.filter(
    (e) => friendAllowed.has(e.user_id) && cityMatches(e)
  );

  // Popular spots among friends (aggregated strictly from followed friends' logs)
  const friendSpotAgg = new Map<
    string,
    {
      id: string;
      name: string;
      area: string | null;
      city: string;
      count: number;
      ratingSum: number;
      ratingCount: number;
    }
  >();
  for (const entry of friendEntries) {
    const place = entry.food?.place;
    if (!place) continue;
    const prev = friendSpotAgg.get(place.id) ?? {
      ...place,
      count: 0,
      ratingSum: 0,
      ratingCount: 0,
    };
    prev.count += 1;
    if (entry.rating !== null) {
      prev.ratingSum += Number(entry.rating);
      prev.ratingCount += 1;
    }
    friendSpotAgg.set(place.id, prev);
  }
  const popularFriendSpots = Array.from(friendSpotAgg.values())
    .sort((a, b) => {
      if (b.count !== a.count) return b.count - a.count;
      const avgA = a.ratingCount ? a.ratingSum / a.ratingCount : 0;
      const avgB = b.ratingCount ? b.ratingSum / b.ratingCount : 0;
      return avgB - avgA;
    })
    .slice(0, 6);

  const wishlistPreview = (wishlistRows ?? []).slice(0, 4).map((row) => {
    const place = Array.isArray(row.places) ? row.places[0] : row.places;
    return { ...row, place };
  });

  return (
    <div className="space-y-12">
      {/* Personalized Welcome Banner */}
      <section className="space-y-4 rounded-2xl border border-border bg-surface p-5 sm:p-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <h1 className="font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Welcome back, {profile?.display_name || profile?.username || "friend"}.
            </h1>
            <p className="text-sm text-muted sm:text-base">
              Here&apos;s what your friends have been eating and what&apos;s next
              on your list.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/log"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-accent px-5 text-sm font-medium text-accent-fg transition-colors hover:bg-accent-hover sm:min-h-9"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Log a dish
            </Link>
            <Link
              href="/wishlist"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-border bg-background px-4 text-sm font-medium text-foreground transition-colors hover:border-border-strong sm:min-h-9"
            >
              <Bookmark className="h-4 w-4 text-accent" aria-hidden="true" />
              Want to Try
            </Link>
            <Link
              href="/explore"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-border bg-background px-4 text-sm font-medium text-foreground transition-colors hover:border-border-strong sm:min-h-9"
            >
              <Search className="h-4 w-4 text-muted" aria-hidden="true" />
              Explore spots
            </Link>
          </div>
        </div>

        <nav
          aria-label="Filter home by city"
          className="flex items-center gap-1.5 overflow-x-auto border-t border-border pt-4 pb-1 sm:pb-0"
        >
          {cityPills.map((city) => {
            const isActive = activeCity.toLowerCase() === city.toLowerCase();
            return (
              <Link
                key={city}
                href={buildCityHref(city, includeSelf ? "me" : "friends")}
                aria-current={isActive ? "true" : undefined}
                className={`inline-flex min-h-11 shrink-0 items-center rounded-full border px-3 text-xs font-medium whitespace-nowrap transition-colors sm:min-h-8 ${
                  isActive
                    ? "border-accent/40 bg-accent-soft text-accent-soft-fg"
                    : "border-border bg-background text-muted hover:text-foreground"
                }`}
              >
                {city === "All" ? "All cities" : city}
              </Link>
            );
          })}
        </nav>
      </section>

      {/* Section 1: New from friends */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2.5">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">
            New from friends
          </h2>

          <div className="flex flex-wrap items-center gap-3">
            <div
              role="group"
              aria-label="Friends feed filter"
              className="inline-flex items-center rounded-full border border-border bg-surface-muted p-0.5 text-[11px]"
            >
              <Link
                href={buildCityHref(activeCity, "friends")}
                aria-current={!includeSelf ? "true" : undefined}
                className={`inline-flex min-h-11 items-center rounded-full px-3 font-medium whitespace-nowrap sm:min-h-7 ${
                  !includeSelf
                    ? "bg-surface text-foreground ring-1 ring-border"
                    : "text-muted hover:text-foreground"
                }`}
              >
                Friends only
              </Link>
              <Link
                href={buildCityHref(activeCity, "me")}
                aria-current={includeSelf ? "true" : undefined}
                className={`inline-flex min-h-11 items-center rounded-full px-3 font-medium whitespace-nowrap sm:min-h-7 ${
                  includeSelf
                    ? "bg-surface text-foreground ring-1 ring-border"
                    : "text-muted hover:text-foreground"
                }`}
              >
                Friends + Me
              </Link>
            </div>

            <Link
              href="/community"
              className="text-xs font-medium text-muted hover:text-foreground"
            >
              Community
            </Link>
          </div>
        </div>

        {friendEntries.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {friendEntries.slice(0, 6).map((entry) => (
              <PosterDishCard
                key={entry.id}
                entry={entry}
                isMutualFriend={mutualFriendSet.has(entry.user_id)}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-border bg-surface p-5 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border bg-surface-muted text-accent">
                <Users className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="space-y-0.5">
                <p className="text-sm font-semibold text-foreground">
                  {followedIds.length === 0
                    ? "Follow friends to see their dishes here"
                    : "No recent logs from your friends yet"}
                </p>
                <p className="text-xs text-muted">
                  Find food lovers in your city or browse what the whole
                  community is eating.
                </p>
              </div>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2">
              <Link
                href="/members"
                className="inline-flex min-h-11 items-center rounded-full bg-accent px-4 text-xs font-medium text-accent-fg hover:bg-accent-hover sm:min-h-8"
              >
                Find friends to follow
              </Link>
              <Link
                href="/community"
                className="inline-flex min-h-11 items-center rounded-full border border-border bg-background px-4 text-xs font-medium text-foreground hover:border-border-strong sm:min-h-8"
              >
                Browse community activity
              </Link>
            </div>
          </div>
        )}
      </section>

      {/* Section 2: Popular with friends (only shown when friends have logs) */}
      {popularFriendSpots.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-2 border-b border-border pb-2.5">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">
              Popular with friends
            </h2>
            <Link
              href="/explore"
              className="text-xs font-medium text-muted hover:text-foreground"
            >
              More
            </Link>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {popularFriendSpots.map((spot) => (
              <Link
                key={`fr-spot-${spot.id}`}
                href={`/spot/${spot.id}`}
                className="flex flex-col justify-between gap-2 rounded-xl border border-border bg-surface p-4 transition-colors hover:border-border-strong"
              >
                <div className="min-w-0 space-y-1">
                  <h3 className="truncate text-sm font-semibold text-foreground">
                    {spot.name}
                  </h3>
                  <p className="flex items-center gap-1 truncate text-xs text-muted">
                    <MapPin
                      className="h-3.5 w-3.5 shrink-0 text-accent"
                      aria-hidden="true"
                    />
                    {[spot.area, spot.city].filter(Boolean).join(", ")}
                  </p>
                </div>
                <p className="text-xs text-muted">
                  {spot.count} {spot.count === 1 ? "friend log" : "friend logs"}
                  {spot.ratingCount > 0
                    ? ` · ${(spot.ratingSum / spot.ratingCount).toFixed(1)} ★`
                    : ""}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Section 3: From your Want to Try list */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-2 border-b border-border pb-2.5">
          <h2 className="inline-flex items-center gap-1.5 text-sm font-semibold uppercase tracking-wider text-muted">
            <Bookmark className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            From your Want to Try list
          </h2>
          <Link
            href="/wishlist"
            className="text-xs font-medium text-muted hover:text-foreground"
          >
            View all
          </Link>
        </div>

        {wishlistPreview.length === 0 ? (
          <p className="rounded-xl border border-border bg-surface px-4 py-3.5 text-xs text-muted">
            Nothing saved yet — tap the bookmark icon on any spot or menu item
            to build your Want to Try queue.
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {wishlistPreview.map((item) => {
              const logHref = `/log?spot=${item.place_id}&dish=${encodeURIComponent(
                item.dish_name ?? ""
              )}&price=${item.price_inr ?? ""}&wishlistId=${item.id}`;
              return (
                <article
                  key={item.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-border bg-surface p-4"
                >
                  <div className="min-w-0 space-y-1">
                    <h3 className="truncate text-sm font-semibold text-foreground">
                      {item.dish_name || item.place?.name || "Saved spot"}
                    </h3>
                    {item.place && (
                      <Link
                        href={`/spot/${item.place.id}`}
                        className="block truncate text-xs text-muted hover:text-accent"
                      >
                        {item.place.name}
                        {item.place.city ? ` · ${item.place.city}` : ""}
                      </Link>
                    )}
                    {item.price_inr !== null && (
                      <p className="text-xs font-medium text-foreground/85">
                        {formatInr(item.price_inr)}
                      </p>
                    )}
                  </div>
                  <Link
                    href={logHref}
                    className="inline-flex min-h-11 w-fit items-center gap-1 rounded-full border border-border bg-background px-3 text-xs font-medium text-foreground hover:border-accent hover:text-accent sm:min-h-8"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    Log
                  </Link>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <PublicDiscoverySections
        popularReviews={popularReviews}
        popularLists={popularLists}
        entryLikeCounts={entryLikeCounts}
        viewerLikedEntries={viewerLikedEntries}
        userId={userId}
        dishWishlistMap={dishWishlistMap}
      />
    </div>
  );
}

function HomeSkeleton() {
  return (
    <div className="space-y-8" aria-label="Loading home feed" aria-busy="true">
      <div className="h-44 rounded-2xl border border-border bg-surface" />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {[0, 1, 2, 3, 4, 5].map((k) => (
          <div
            key={k}
            className="aspect-[4/5] rounded-xl border border-border bg-surface"
          />
        ))}
      </div>
    </div>
  );
}

export default function HomePage({ searchParams }: HomePageProps) {
  return (
    <Suspense fallback={<HomeSkeleton />}>
      <HomeContent searchParams={searchParams} />
    </Suspense>
  );
}
