import {
  ArrowRight,
  Bookmark,
  Flame,
  ListOrdered,
  MapPin,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Users,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { Avatar } from "@/components/avatar";
import { CuratorBadge } from "@/components/curator-badge";
import { HorizontalPillRail } from "@/components/horizontal-pill-rail";
import { LikeButton } from "@/components/like-button";
import { StarDisplay } from "@/components/star-display";
import { VegIndicator } from "@/components/veg-indicator";
import { WishlistButton } from "@/components/wishlist-button";
import { getAuthSession } from "@/lib/auth";
import {
  getCommunityShowdowns,
  getCuratedCityGuides,
} from "@/lib/curated-guides";
import {
  assignUniqueImagesForDishes,
  assignUniqueImagesForPlaces,
  type EditorialImage,
  getEditorialImageForDish,
  isNonVegText,
  isVegSafeEntry,
  isVegSafePlace,
} from "@/lib/editorial-images";
import { MAJOR_CITIES } from "@/lib/external-places";
import {
  getCachedPublicLists,
  getCachedPublicPlacesByCity,
  getCachedPublicRecentEntries,
  type PublicFoodEntry,
} from "@/lib/public-data";
import { createClient } from "@/lib/supabase/server";
import { formatInr } from "@/lib/validators";

type HomePageProps = {
  searchParams: Promise<{
    city?: string | string[];
    feed?: string | string[];
  }>;
};

function buildCityHref(city: string, feed?: "friends" | "me") {
  const params = new URLSearchParams();
  if (feed === "me") params.set("feed", "me");
  if (city !== "All") params.set("city", city);
  const qs = params.toString();
  return qs ? `/?${qs}` : "/";
}

function cityMatchesEntry(entry: PublicFoodEntry, activeCity: string) {
  return (
    activeCity === "All" ||
    entry.food?.place?.city?.toLowerCase() === activeCity.toLowerCase()
  );
}

function createHomeUsedSrcs(
  includeHeroCollage = false,
  vegOnly = true
): Set<string> {
  const used = new Set<string>();
  for (const g of getCuratedCityGuides({ vegOnly })) used.add(g.imageSrc);
  for (const s of getCommunityShowdowns({ vegOnly })) used.add(s.imageSrc);
  if (includeHeroCollage) {
    used.add("/images/food/masala-dosa.webp");
    used.add("/images/food/pav-bhaji.webp");
    used.add("/images/food/fudge-sundae.webp");
  }
  return used;
}

function PosterDishCard({
  entry,
  isMutualFriend = false,
  assignedImage,
}: {
  entry: PublicFoodEntry;
  isMutualFriend?: boolean;
  assignedImage?: EditorialImage;
}) {
  const dishName = entry.food?.dish_name ?? "Dish";
  const place = entry.food?.place;
  const href = place ? `/spot/${place.id}` : "/";
  const logHref = place
    ? `/log?spot=${place.id}&dish=${encodeURIComponent(dishName)}${
        entry.food?.price_inr !== null && entry.food?.price_inr !== undefined
          ? `&price=${entry.food.price_inr}`
          : ""
      }${entry.is_revisit ? "&revisit=1" : ""}`
    : null;
  const rawPhotoUrl = entry.food?.photo_url?.trim() ?? "";
  const hasExplicitPhoto =
    rawPhotoUrl.startsWith("https://") || rawPhotoUrl.startsWith("/images/food/");
  const fallback =
    assignedImage ?? getEditorialImageForDish(dishName, entry.food?.tags);
  const imgSrc = hasExplicitPhoto ? rawPhotoUrl : fallback.src;
  const imgAlt = hasExplicitPhoto ? dishName : fallback.alt;

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-xl border border-border bg-surface transition-all hover:border-accent/50 hover:shadow-sm">
      <div className="relative aspect-[4/5] w-full overflow-hidden">
        <Link href={href} className="relative block h-full w-full">
          <Image
            src={imgSrc}
            alt={imgAlt}
            fill
            quality={82}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 16vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent"
          />

          <div className="absolute top-2.5 left-2.5 flex flex-wrap items-center gap-1">
            {isMutualFriend && (
              <span className="rounded-full bg-accent px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-accent-fg">
                Friend
              </span>
            )}
            {entry.is_revisit && (
              <span className="inline-flex items-center gap-0.5 rounded-full bg-black/75 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-[#FFFDF9]">
                <RotateCcw className="h-2.5 w-2.5" aria-hidden="true" />
                Revisit
              </span>
            )}
          </div>

          <div className="absolute inset-x-0 bottom-0 flex flex-col gap-1 p-3 text-[#FFFDF9]">
            <h3 className="line-clamp-2 font-display text-sm font-semibold leading-tight tracking-tight drop-shadow-xs">
              {dishName}
            </h3>
            {place && (
              <p className="truncate text-[11px] font-medium text-white/80">
                {place.name}
              </p>
            )}
            <div className="flex items-center justify-between gap-1.5 pt-0.5">
              {entry.rating !== null ? (
                <StarDisplay
                  rating={Number(entry.rating)}
                  size="sm"
                  idPrefix={`poster-${entry.id}`}
                />
              ) : (
                <span />
              )}
              {entry.food?.price_inr !== null &&
                entry.food?.price_inr !== undefined && (
                  <span className="font-mono text-[10px] font-semibold text-white/90">
                    {formatInr(entry.food.price_inr)}
                  </span>
                )}
            </div>
          </div>
        </Link>

        {logHref && (
          <Link
            href={logHref}
            aria-label={`Log or revisit ${dishName}`}
            className="pointer-events-none absolute top-2.5 right-2.5 z-10 hidden items-center gap-1 rounded-full border border-white/25 bg-black/75 px-2.5 py-1 text-[10px] font-semibold text-[#FFFDF9] opacity-0 transition-opacity hover:border-accent hover:bg-accent group-hover:pointer-events-auto group-hover:opacity-100 focus-visible:pointer-events-auto focus-visible:opacity-100 sm:inline-flex"
          >
            {entry.is_revisit ? (
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
            ) : (
              <Plus className="h-3 w-3" aria-hidden="true" />
            )}
            {entry.is_revisit ? "Revisit" : "Log"}
          </Link>
        )}
      </div>

      {entry.profile && (
        <div className="flex items-center justify-between gap-1.5 border-t border-border bg-surface px-2.5 py-2">
          <Link
            href={`/u/${entry.profile.username}`}
            className="inline-flex min-w-0 items-center gap-1.5 text-[11px] text-muted transition-colors hover:text-foreground"
          >
            <Avatar
              src={entry.profile.avatar_url}
              name={entry.profile.display_name || entry.profile.username}
              size="xs"
            />
            <span className="truncate">@{entry.profile.username}</span>
          </Link>
        </div>
      )}
    </article>
  );
}

/**
 * Primary above-the-fold stream: Hero + City filter +
 * - Logged out: strictly public discovery (ZERO friends sections)
 * - Logged in: New from friends + Popular with friends + Want to Try preview
 */
async function HomePrimarySection({ searchParams }: HomePageProps) {
  const resolved = await searchParams;
  const rawCity = Array.isArray(resolved.city) ? resolved.city[0] : resolved.city;
  const rawFeed = Array.isArray(resolved.feed) ? resolved.feed[0] : resolved.feed;
  const activeCity = rawCity?.trim() || "All";
  const includeSelf = rawFeed === "me";

  const [{ userId, profile }, allEntries, rawPopularSpots] = await Promise.all([
    getAuthSession(),
    getCachedPublicRecentEntries(60),
    getCachedPublicPlacesByCity(activeCity, 48),
  ]);

  const cityPills = ["All", ...MAJOR_CITIES];

  // =========================================================================
  // LOGGED-OUT VIEW — STRICTLY PUBLIC & VEGETARIAN DISCOVERY (ZERO FRIENDS)
  // =========================================================================
  if (!userId) {
    const cityFilteredPublicEntries = allEntries.filter(
      (e) => cityMatchesEntry(e, activeCity) && isVegSafeEntry(e)
    );
    const popularSpots = rawPopularSpots
      .filter((spot) => isVegSafePlace(spot))
      .slice(0, 6);
    const entryIds = cityFilteredPublicEntries.map((e) => e.id);
    const supabase = await createClient();
    const { data: entryLikes } =
      entryIds.length > 0
        ? await supabase
            .from("entry_likes")
            .select("entry_id")
            .in("entry_id", entryIds)
        : { data: [] };

    const entryLikeCounts = new Map<string, number>();
    for (const row of entryLikes ?? []) {
      entryLikeCounts.set(
        row.entry_id,
        (entryLikeCounts.get(row.entry_id) ?? 0) + 1
      );
    }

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

    const usedSrcs = createHomeUsedSrcs(true, true);
    const popularLogImages = assignUniqueImagesForDishes(
      popularLogs.map((entry) => ({
        id: entry.id,
        dishName: entry.food?.dish_name ?? "Dish",
        photoUrl: entry.food?.photo_url,
        tags: entry.food?.tags,
      })),
      usedSrcs,
      { vegOnly: true }
    );
    const popularSpotImages = assignUniqueImagesForPlaces(
      popularSpots,
      undefined,
      usedSrcs,
      { vegOnly: true }
    );

    return (
      <div className="space-y-12">
        <section className="overflow-hidden rounded-2xl border border-border bg-surface p-6 sm:p-8 lg:p-10">
          <div className="grid items-center gap-8 lg:grid-cols-[1.15fr_1fr]">
            <div className="space-y-5 text-center lg:text-left">
              <div className="space-y-3">
                <h1 className="font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl lg:text-[2.75rem] lg:leading-[1.08]">
                  Track dishes you&apos;ve eaten. Save local spots you love.
                </h1>
                <p className="mx-auto max-w-xl text-sm leading-relaxed text-muted sm:text-base lg:mx-0">
                  Discover what&apos;s worth ordering across Bengaluru,
                  Hyderabad, Visakhapatnam, Tamil Nadu, and iconic cities across
                  India.
                </p>
              </div>

              <div className="flex flex-col items-center justify-center gap-3 sm:flex-row lg:justify-start">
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
            </div>

            {/* Asymmetric 3-photo editorial dish collage (strictly vegetarian) */}
            <div className="grid grid-cols-3 gap-2.5 sm:gap-3 lg:grid-cols-2 lg:grid-rows-2">
              <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-border bg-surface-muted lg:row-span-2 lg:aspect-auto lg:min-h-[260px]">
                <Image
                  src="/images/food/masala-dosa.webp"
                  alt="Crispy golden rolled masala dosa on a banana leaf with sambar and chutney"
                  fill
                  priority
                  quality={82}
                  sizes="(max-width: 1024px) 33vw, 240px"
                  className="object-cover"
                />
              </div>
              <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-border bg-surface-muted lg:aspect-[16/10]">
                <Image
                  src="/images/food/pav-bhaji.webp"
                  alt="Mumbai street-style buttered pav bhaji topped with cilantro and onions"
                  fill
                  quality={82}
                  sizes="(max-width: 1024px) 33vw, 220px"
                  className="object-cover"
                />
              </div>
              <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-border bg-surface-muted lg:aspect-[16/10]">
                <Image
                  src="/images/food/fudge-sundae.webp"
                  alt="Chocolate fudge brownie and ice cream sundae drizzled with chocolate sauce"
                  fill
                  quality={82}
                  sizes="(max-width: 1024px) 33vw, 220px"
                  className="object-cover"
                />
              </div>
            </div>
          </div>

          <HorizontalPillRail
            as="nav"
            ariaLabel="Filter home by city"
            fadeSurface="surface"
            className="mt-6 border-t border-border pt-5"
            innerClassName="gap-1.5 sm:justify-center lg:justify-start"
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
          </HorizontalPillRail>
        </section>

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
                <PosterDishCard
                  key={entry.id}
                  entry={entry}
                  assignedImage={popularLogImages.get(entry.id)}
                />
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

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {popularSpots.map((spot) => {
              const spotPhoto = popularSpotImages.get(spot.id) ?? {
                src: "/images/food/butter-naan-dal.webp",
                alt: spot.name,
              };
              return (
                <div
                  key={`pub-spot-${spot.id}`}
                  className="group relative flex flex-col overflow-hidden rounded-xl border border-border bg-surface transition-all hover:border-accent/50 hover:shadow-sm"
                >
                  <Link
                    href={`/spot/${spot.id}`}
                    className="flex flex-1 flex-col"
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-border bg-surface-muted">
                      <Image
                        src={spotPhoto.src}
                        alt={spotPhoto.alt}
                        fill
                        quality={82}
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                      <span className="absolute top-2.5 left-2.5 rounded-full bg-black/65 px-2.5 py-0.5 text-[10px] font-semibold tracking-wide text-white">
                        {spot.city}
                      </span>
                    </div>
                    <div className="flex flex-1 flex-col justify-between gap-2 p-4">
                      <div className="min-w-0 space-y-1">
                        <h3 className="truncate font-display text-base font-semibold text-foreground group-hover:text-accent">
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
                    </div>
                  </Link>

                  <Link
                    href={`/log?spot=${spot.id}`}
                    aria-label={`Log a dish at ${spot.name}`}
                    className="pointer-events-none absolute top-2.5 right-2.5 z-10 hidden items-center gap-1 rounded-full border border-white/25 bg-black/75 px-2.5 py-1 text-[10px] font-semibold text-[#FFFDF9] opacity-0 transition-opacity hover:border-accent hover:bg-accent group-hover:pointer-events-auto group-hover:opacity-100 focus-visible:pointer-events-auto focus-visible:opacity-100 sm:inline-flex"
                  >
                    <Plus className="h-3 w-3" aria-hidden="true" />
                    Log dish
                  </Link>
                </div>
              );
            })}
          </div>

          <div className="flex flex-col items-start justify-between gap-3 rounded-xl border border-border bg-surface px-4 py-3.5 sm:flex-row sm:items-center">
            <div className="space-y-0.5">
              <p className="text-xs font-semibold text-foreground">
                More restaurants &amp; full menus coming soon
              </p>
              <p className="text-xs text-muted">
                New spots across Bengaluru, Hyderabad, Visakhapatnam, Tamil
                Nadu, and India are added continuously.
              </p>
            </div>
            <Link
              href="/log"
              className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border border-border bg-background px-4 text-xs font-medium text-foreground transition-colors hover:border-accent hover:text-accent sm:min-h-8"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Add a missing spot
            </Link>
          </div>
        </section>
      </div>
    );
  }

  // =========================================================================
  // LOGGED-IN VIEW — PERSONALIZED FRIENDS + WISHLIST
  // =========================================================================
  const supabase = await createClient();
  const [{ data: followingRows }, { data: followerRows }, { data: wishlistRows }] =
    await Promise.all([
      supabase
        .from("follows")
        .select("following_id")
        .eq("follower_id", userId)
        .limit(200),
      supabase
        .from("follows")
        .select("follower_id")
        .eq("following_id", userId)
        .limit(200),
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
        .limit(4),
    ]);

  const followedIds = (followingRows ?? []).map((r) => r.following_id);
  const followerSet = new Set((followerRows ?? []).map((r) => r.follower_id));
  const mutualFriendSet = new Set<string>(
    followedIds.filter((id) => followerSet.has(id))
  );

  const friendAllowed = new Set<string>(
    includeSelf ? [userId, ...followedIds] : followedIds
  );
  const friendEntries = allEntries.filter(
    (e) => friendAllowed.has(e.user_id) && cityMatchesEntry(e, activeCity)
  );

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

  const friendCardEntries = friendEntries.slice(0, 6);
  const friendUsedSrcs = createHomeUsedSrcs(false);
  const friendImageMap = assignUniqueImagesForDishes(
    friendCardEntries.map((entry) => ({
      id: entry.id,
      dishName: entry.food?.dish_name ?? "Dish",
      photoUrl: entry.food?.photo_url,
      tags: entry.food?.tags,
    })),
    friendUsedSrcs
  );

  const wishlistPreview = (wishlistRows ?? []).map((row) => {
    const place = Array.isArray(row.places) ? row.places[0] : row.places;
    return { ...row, place };
  });

  return (
    <div className="space-y-12">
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

        <HorizontalPillRail
          as="nav"
          ariaLabel="Filter home by city"
          fadeSurface="surface"
          className="border-t border-border pt-4"
          innerClassName="gap-1.5"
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
        </HorizontalPillRail>
      </section>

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

        {friendCardEntries.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {friendCardEntries.map((entry) => (
              <PosterDishCard
                key={entry.id}
                entry={entry}
                isMutualFriend={mutualFriendSet.has(entry.user_id)}
                assignedImage={friendImageMap.get(entry.id)}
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
              <div
                key={`fr-spot-${spot.id}`}
                className="group relative flex flex-col justify-between gap-2 rounded-xl border border-border bg-surface p-4 transition-all hover:border-accent/50 hover:shadow-sm"
              >
                <Link
                  href={`/spot/${spot.id}`}
                  className="flex flex-col justify-between gap-2"
                >
                  <div className="min-w-0 space-y-1 pr-16">
                    <h3 className="truncate text-sm font-semibold text-foreground group-hover:text-accent">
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
                <Link
                  href={`/log?spot=${spot.id}`}
                  aria-label={`Log a dish at ${spot.name}`}
                  className="pointer-events-none absolute top-3 right-3 z-10 hidden items-center gap-1 rounded-full border border-border bg-background px-2.5 py-1 text-[10px] font-semibold text-foreground opacity-0 transition-opacity hover:border-accent hover:text-accent group-hover:pointer-events-auto group-hover:opacity-100 focus-visible:pointer-events-auto focus-visible:opacity-100 sm:inline-flex"
                >
                  <Plus className="h-3 w-3" aria-hidden="true" />
                  Log
                </Link>
              </div>
            ))}
          </div>
        </section>
      )}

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
    </div>
  );
}

/**
 * Independent stream: Personalized Veg / Non-Veg picks for signed-in users
 */
async function HomePickedForYouSection() {
  const { userId, profile } = await getAuthSession();
  if (!userId) return null;

  const diet =
    profile?.diet_preference === "veg" || profile?.diet_preference === "non_veg"
      ? profile.diet_preference
      : "all";
  const userCity = profile?.city?.trim() || "Hyderabad";
  const supabase = await createClient();

  type PickRow = {
    id: string;
    name: string;
    price_inr: number | null;
    is_veg: boolean | null;
    is_signature: boolean;
    category: string;
    places: {
      id: string;
      name: string;
      area: string | null;
      city: string;
      cuisine: string | null;
    } | null;
  };

  const baseSelect = `
    id,
    name,
    price_inr,
    is_veg,
    is_signature,
    category,
    places!inner ( id, name, area, city, cuisine )
  `;

  const vegOnlyPicks = diet !== "non_veg";

  let localQuery = supabase
    .from("menu_items")
    .select(baseSelect)
    .ilike("places.city", userCity)
    .order("is_signature", { ascending: false })
    .order("name", { ascending: true })
    .limit(18);
  if (vegOnlyPicks) localQuery = localQuery.eq("is_veg", true);
  else localQuery = localQuery.eq("is_veg", false);

  const [localRes, wishlistRes] = await Promise.all([
    localQuery,
    supabase
      .from("wishlist_items")
      .select("id, place_id, dish_name")
      .eq("user_id", userId)
      .limit(100),
  ]);

  const mapRow = (row: Record<string, unknown>): PickRow => {
    const placeRaw = row.places;
    const place = Array.isArray(placeRaw) ? placeRaw[0] : placeRaw;
    return {
      id: String(row.id),
      name: String(row.name),
      price_inr: typeof row.price_inr === "number" ? row.price_inr : null,
      is_veg: typeof row.is_veg === "boolean" ? row.is_veg : null,
      is_signature: Boolean(row.is_signature),
      category: String(row.category ?? "Popular"),
      places: place
        ? {
            id: String((place as Record<string, unknown>).id),
            name: String((place as Record<string, unknown>).name),
            area: ((place as Record<string, unknown>).area as string | null) ?? null,
            city: String((place as Record<string, unknown>).city),
            cuisine:
              ((place as Record<string, unknown>).cuisine as string | null) ??
              null,
          }
        : null,
    };
  };

  const candidates: PickRow[] = (localRes.data ?? []).map((r) =>
    mapRow(r as unknown as Record<string, unknown>)
  );

  // Backfill from top pan-India signature items if fewer than 6 local matches
  if (candidates.length < 6) {
    let fallbackQuery = supabase
      .from("menu_items")
      .select(baseSelect)
      .eq("is_signature", true)
      .limit(24);
    if (vegOnlyPicks) fallbackQuery = fallbackQuery.eq("is_veg", true);
    else fallbackQuery = fallbackQuery.eq("is_veg", false);

    const { data: fallbackRows } = await fallbackQuery;
    const seen = new Set(candidates.map((c) => c.id));
    for (const raw of fallbackRows ?? []) {
      const mapped = mapRow(raw as unknown as Record<string, unknown>);
      if (!seen.has(mapped.id)) {
        candidates.push(mapped);
        seen.add(mapped.id);
      }
      if (candidates.length >= 12) break;
    }
  }

  // Strictly enforce Veg safety filter on default ('veg' and 'all') home views
  const safePicks = vegOnlyPicks
    ? candidates.filter((item) => item.is_veg === true).slice(0, 6)
    : candidates.slice(0, 6);

  if (safePicks.length === 0) return null;

  // Reserve static home images + extra pool slots so picks stay visually unique
  const usedSrcs = createHomeUsedSrcs(false, vegOnlyPicks);
  const pickImages = assignUniqueImagesForDishes(
    safePicks.map((item) => ({
      id: item.id,
      dishName: item.name,
      cuisine: item.places?.cuisine ?? item.category,
      isVeg: vegOnlyPicks ? true : item.is_veg,
    })),
    usedSrcs,
    { vegOnly: vegOnlyPicks }
  );

  const wishMap = new Map<string, string>();
  for (const row of wishlistRes.data ?? []) {
    const key = `${row.place_id}::${(row.dish_name ?? "").trim().toLowerCase()}`;
    wishMap.set(key, row.id);
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">
            Picked for you
          </h2>
          {diet === "veg" ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-herb/40 bg-herb-soft px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-herb-soft-fg">
              <VegIndicator isVeg />
              Vegetarian picks
            </span>
          ) : diet === "non_veg" ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-accent-soft px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-accent-soft-fg">
              <VegIndicator isVeg={false} />
              Non-Veg highlights
            </span>
          ) : null}
        </div>

        <Link
          href="/settings"
          className="text-xs font-medium text-muted hover:text-foreground"
        >
          {diet === "all"
            ? "Choose Veg or Non-Veg →"
            : `Based on ${userCity} · Update`}
        </Link>
      </div>

      {diet === "all" && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface px-4 py-3 text-xs text-muted">
          <span>
            Set your preference to <strong className="text-foreground">Vegetarian</strong> or{" "}
            <strong className="text-foreground">Non-Vegetarian</strong> to
            tailor dishes across Slateline.
          </span>
          <Link
            href="/settings"
            className="inline-flex min-h-11 items-center rounded-full border border-accent/40 bg-accent-soft px-3.5 font-semibold text-accent-soft-fg sm:min-h-8"
          >
            Set food preference
          </Link>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {safePicks.map((item) => {
          const place = item.places;
          const img = pickImages.get(item.id) ?? {
            src: "/images/food/paneer-tikka.webp",
            alt: item.name,
          };
          const wishKey = place
            ? `${place.id}::${item.name.trim().toLowerCase()}`
            : "";
          const logHref = place
            ? `/log?spot=${place.id}&dish=${encodeURIComponent(item.name)}${
                item.price_inr !== null ? `&price=${item.price_inr}` : ""
              }`
            : "/log";

          return (
            <article
              key={`pick-${item.id}`}
              className="group flex flex-col overflow-hidden rounded-xl border border-border bg-surface transition-all hover:border-accent/50 hover:shadow-sm"
            >
              <Link
                href={place ? `/spot/${place.id}` : "/explore"}
                className="relative block aspect-[4/3] w-full overflow-hidden border-b border-border bg-surface-muted"
              >
                <Image
                  src={img.src}
                  alt={img.alt}
                  fill
                  quality={82}
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 16vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
                <span className="absolute top-2 left-2 rounded-md bg-surface/95 p-1 shadow-xs">
                  <VegIndicator isVeg={item.is_veg} />
                </span>
              </Link>

              <div className="flex flex-1 flex-col justify-between gap-2 p-2.5">
                <div className="min-w-0 space-y-0.5">
                  <h3 className="line-clamp-2 font-display text-xs font-semibold leading-snug text-foreground">
                    {item.name}
                  </h3>
                  {place && (
                    <Link
                      href={`/spot/${place.id}`}
                      className="block truncate text-[11px] text-muted hover:text-accent"
                    >
                      {place.name}
                    </Link>
                  )}
                  <p className="text-[11px] font-medium text-foreground/85">
                    {item.price_inr !== null ? formatInr(item.price_inr) : place?.city}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-1 border-t border-border pt-2">
                  {place ? (
                    <WishlistButton
                      placeId={place.id}
                      dishName={item.name}
                      menuItemId={item.id}
                      priceInr={item.price_inr}
                      initialWishlistId={wishMap.get(wishKey) ?? null}
                      currentUserId={userId}
                      redirectPath="/"
                      variant="compact"
                    />
                  ) : (
                    <span />
                  )}
                  <Link
                    href={logHref}
                    className="inline-flex min-h-8 items-center gap-0.5 rounded-full border border-border bg-background px-2.5 text-[10px] font-semibold text-foreground hover:border-accent hover:text-accent"
                  >
                    <Plus className="h-3 w-3" aria-hidden="true" />
                    Log
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

/**
 * Independent below-the-fold stream: Popular reviews this week
 */
async function HomePopularReviewsSection({ searchParams }: HomePageProps) {
  const resolved = await searchParams;
  const rawCity = Array.isArray(resolved.city) ? resolved.city[0] : resolved.city;
  const activeCity = rawCity?.trim() || "All";

  const [{ userId, profile }, allEntries] = await Promise.all([
    getAuthSession(),
    getCachedPublicRecentEntries(60),
  ]);

  const vegSafePublicDiscovery =
    !userId || profile?.diet_preference !== "non_veg";

  const reviewedEntries = allEntries.filter(
    (e) =>
      cityMatchesEntry(e, activeCity) &&
      Boolean(e.review && e.review.trim().length > 0) &&
      (!vegSafePublicDiscovery || isVegSafeEntry(e))
  );
  const entryIds = reviewedEntries.map((e) => e.id);

  const supabase = await createClient();
  const [entryLikesRes, wishlistRes] = await Promise.all([
    entryIds.length > 0
      ? supabase
          .from("entry_likes")
          .select("entry_id, user_id")
          .in("entry_id", entryIds)
      : Promise.resolve({ data: [] }),
    userId
      ? supabase
          .from("wishlist_items")
          .select("id, place_id, dish_name")
          .eq("user_id", userId)
          .limit(100)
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

  const dishWishlistMap = new Map<string, string>();
  for (const row of wishlistRes.data ?? []) {
    const key = `${row.place_id}::${(row.dish_name ?? "").trim().toLowerCase()}`;
    dishWishlistMap.set(key, row.id);
  }

  const fourteenDaysAgo = new Date();
  fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 14);
  const cutoffIso = fourteenDaysAgo.toISOString().slice(0, 10);

  const byLikesThenRecency = (a: PublicFoodEntry, b: PublicFoodEntry) => {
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

  const popularReviews: PublicFoodEntry[] = [...recentWindowReviews];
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

  return (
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
              Log what you ordered, rate it in half-stars, and help diners skip
              the duds.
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
                        initialWishlistId={dishWishlistMap.get(wishKey) ?? null}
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
  );
}

/**
 * Independent below-the-fold stream: Popular lists & curated city guides
 */
async function HomePopularListsSection() {
  const [{ userId, profile }, rawLists] = await Promise.all([
    getAuthSession(),
    getCachedPublicLists(24),
  ]);

  const vegSafePublicDiscovery =
    !userId || profile?.diet_preference !== "non_veg";

  const eligibleLists = vegSafePublicDiscovery
    ? rawLists.filter((l) => !isNonVegText(l.title))
    : rawLists;

  const listIds = eligibleLists.map((l) => l.id);
  const supabase = await createClient();
  const { data: listLikesRows } =
    listIds.length > 0
      ? await supabase
          .from("list_likes")
          .select("list_id, user_id")
          .in("list_id", listIds)
      : { data: [] };

  const listLikeCounts = new Map<string, number>();
  const viewerLikedLists = new Set<string>();
  for (const row of listLikesRows ?? []) {
    listLikeCounts.set(row.list_id, (listLikeCounts.get(row.list_id) ?? 0) + 1);
    if (userId && row.user_id === userId) viewerLikedLists.add(row.list_id);
  }

  const popularLists = eligibleLists
    .map((l) => ({
      ...l,
      likeCount: listLikeCounts.get(l.id) ?? 0,
      liked: viewerLikedLists.has(l.id),
    }))
    .sort((a, b) => b.likeCount - a.likeCount)
    .slice(0, 3);

  const curatedGuides = getCuratedCityGuides({
    vegOnly: vegSafePublicDiscovery,
  });

  return (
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

        {curatedGuides.slice(
          0,
          Math.max(0, 3 - popularLists.length) || 3
        ).map((guide) => (
          <Link
            key={guide.id}
            href={guide.href}
            className="group flex flex-col overflow-hidden rounded-xl border border-border bg-surface transition-colors hover:border-border-strong"
          >
            <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-border bg-surface-muted">
              <Image
                src={guide.imageSrc}
                alt={guide.imageAlt}
                fill
                quality={82}
                sizes="(max-width: 640px) 100vw, 33vw"
                className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent"
              />
              <div className="absolute inset-x-0 bottom-0 p-3.5 text-[#FFFDF9]">
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-[#F6C978]">
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  Curated · {guide.cityLabel}
                </span>
                <h3 className="mt-0.5 line-clamp-2 font-display text-sm font-semibold leading-snug">
                  {guide.title}
                </h3>
              </div>
            </div>
            <div className="space-y-1 p-3.5">
              <p className="line-clamp-2 text-xs leading-relaxed text-muted">
                {guide.subtitle}
              </p>
              <p className="truncate text-[11px] font-medium text-foreground/80">
                {guide.spotsHint.join(" · ")}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

/**
 * Static zero-query section: Community Showdowns
 */
async function HomeShowdownsSection() {
  const { userId, profile } = await getAuthSession();
  const vegSafePublicDiscovery =
    !userId || profile?.diet_preference !== "non_veg";
  const showdowns = getCommunityShowdowns({
    vegOnly: vegSafePublicDiscovery,
  }).slice(0, 3);

  return (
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
        {showdowns.map((item) => (
          <Link
            key={item.id}
            href={item.href}
            className="group flex flex-col overflow-hidden rounded-xl border border-border bg-surface transition-colors hover:border-border-strong"
          >
            <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-border bg-surface-muted">
              <Image
                src={item.imageSrc}
                alt={item.imageAlt}
                fill
                quality={82}
                sizes="(max-width: 640px) 100vw, 33vw"
                className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"
              />
              <span className="absolute top-2.5 left-2.5 rounded-full bg-black/65 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
                {item.tag}
              </span>
              <h3 className="absolute inset-x-0 bottom-0 p-3.5 font-display text-base font-semibold leading-snug text-[#FFFDF9]">
                {item.title}
              </h3>
            </div>
            <div className="flex flex-1 flex-col justify-between gap-3 p-4">
              <p className="text-xs leading-relaxed text-muted">
                {item.description}
              </p>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-accent">
                {item.ctaLabel}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

function PrimarySkeleton() {
  return (
    <div
      className="animate-pulse space-y-10"
      aria-label="Loading home feed"
      aria-busy="true"
    >
      <div className="h-48 rounded-2xl border border-border bg-surface" />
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

function ReviewsSkeleton() {
  return (
    <div
      className="animate-pulse space-y-4"
      aria-label="Loading popular reviews"
      aria-busy="true"
    >
      <div className="h-4 w-48 rounded bg-surface-muted" />
      <div className="grid gap-4 sm:grid-cols-2">
        {[0, 1, 2, 3].map((k) => (
          <div
            key={k}
            className="h-44 rounded-xl border border-border bg-surface"
          />
        ))}
      </div>
    </div>
  );
}

function ListsSkeleton() {
  return (
    <div
      className="animate-pulse space-y-4"
      aria-label="Loading popular lists"
      aria-busy="true"
    >
      <div className="h-4 w-52 rounded bg-surface-muted" />
      <div className="grid gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((k) => (
          <div
            key={k}
            className="h-36 rounded-xl border border-border bg-surface"
          />
        ))}
      </div>
    </div>
  );
}

export default function HomePage({ searchParams }: HomePageProps) {
  return (
    <div className="space-y-12">
      <Suspense fallback={<PrimarySkeleton />}>
        <HomePrimarySection searchParams={searchParams} />
      </Suspense>

      <Suspense fallback={null}>
        <HomePickedForYouSection />
      </Suspense>

      <Suspense fallback={<ReviewsSkeleton />}>
        <HomePopularReviewsSection searchParams={searchParams} />
      </Suspense>

      <Suspense fallback={<ListsSkeleton />}>
        <HomePopularListsSection />
      </Suspense>

      <Suspense fallback={null}>
        <HomeShowdownsSection />
      </Suspense>
    </div>
  );
}
