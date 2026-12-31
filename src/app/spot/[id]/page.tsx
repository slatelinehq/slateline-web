import { CheckCircle2, MapPin, Plus } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AddMenuItemForm } from "@/components/add-menu-item-form";
import { EntryCard, type FoodFeedItem } from "@/components/entry-card";
import { SpotMap } from "@/components/spot-map";
import {
  SpotMenuBrowser,
  type SpotMenuDisplayItem,
} from "@/components/spot-menu-browser";
import { StarDisplay } from "@/components/star-display";
import { WishlistButton } from "@/components/wishlist-button";
import { getAuthSession } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { formatPriceRange, isValidUuid } from "@/lib/validators";

type SpotPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ logged?: string | string[] }>;
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  if (!isValidUuid(id)) notFound();

  const supabase = await createClient();
  const { data: place } = await supabase
    .from("places")
    .select("name, city")
    .eq("id", id.trim())
    .maybeSingle();

  if (!place) notFound();

  return {
    title: `${place.name} — ${place.city}`,
    description: `Full menu, dish ratings, and logs for ${place.name} in ${place.city} on Slateline.`,
  };
}

type DishAggregate = {
  key: string;
  displayName: string;
  count: number;
  ratingSum: number;
  ratingCount: number;
  prices: number[];
  tagCounts: Map<string, number>;
  latestPhotoUrl: string | null;
};

async function SpotContent({ params, searchParams }: SpotPageProps) {
  const { id } = await params;
  if (!isValidUuid(id)) notFound();

  const resolvedSearch = await searchParams;
  const justLogged =
    (Array.isArray(resolvedSearch.logged)
      ? resolvedSearch.logged[0]
      : resolvedSearch.logged) === "1";

  const supabase = await createClient();
  const [{ data: place }, { userId }] = await Promise.all([
    supabase
      .from("places")
      .select("id, name, area, city, lat, lng, cuisine")
      .eq("id", id.trim())
      .maybeSingle(),
    getAuthSession(),
  ]);

  if (!place) notFound();

  const [{ data: foodRows }, { data: menuRows }, { data: wishlistRows }] =
    await Promise.all([
      supabase
        .from("food_entries")
        .select(
          `
          entry_id,
          dish_name,
          price_inr,
          photo_url,
          tags,
          entries (
            id,
            user_id,
            mode,
            rating,
            review,
            logged_date,
            created_at,
            profiles!entries_user_id_fkey (
              username,
              display_name,
              avatar_url,
              curator_badge
            )
          )
        `
        )
        .eq("place_id", place.id)
        .limit(100),
      supabase
        .from("menu_items")
        .select("id, name, category, price_inr, is_veg, is_signature")
        .eq("place_id", place.id)
        .order("is_signature", { ascending: false })
        .order("name", { ascending: true })
        .limit(200),
      userId
        ? supabase
            .from("wishlist_items")
            .select("id, dish_name")
            .eq("user_id", userId)
            .eq("place_id", place.id)
        : Promise.resolve({ data: [] }),
    ]);

  let spotWishlistId: string | null = null;
  const dishWishlistMap = new Map<string, string>();
  for (const row of wishlistRows ?? []) {
    const key = row.dish_name?.trim().toLowerCase() ?? "";
    if (!key) {
      spotWishlistId = row.id;
    } else {
      dishWishlistMap.set(key, row.id);
    }
  }

  const items: FoodFeedItem[] = [];
  for (const row of foodRows ?? []) {
    const entry = Array.isArray(row.entries) ? row.entries[0] : row.entries;
    if (!entry || entry.mode !== "food") continue;
    const profile = Array.isArray(entry.profiles)
      ? entry.profiles[0]
      : entry.profiles;

    items.push({
      id: entry.id,
      user_id: entry.user_id,
      rating: entry.rating,
      review: entry.review,
      logged_date: entry.logged_date,
      created_at: entry.created_at,
      profile: profile
        ? {
            username: profile.username,
            display_name: profile.display_name,
            avatar_url: profile.avatar_url,
            curator_badge: profile.curator_badge,
          }
        : null,
      food: {
        dish_name: row.dish_name,
        price_inr: row.price_inr,
        photo_url: row.photo_url,
        tags: row.tags,
        place: {
          id: place.id,
          name: place.name,
          area: place.area,
          city: place.city,
        },
      },
    });
  }

  items.sort((a, b) => {
    const dateDiff = b.logged_date.localeCompare(a.logged_date);
    if (dateDiff !== 0) return dateDiff;
    return b.created_at.localeCompare(a.created_at);
  });

  const dishMap = new Map<string, DishAggregate>();
  let totalRatingSum = 0;
  let totalRatingCount = 0;

  for (const item of items) {
    const rawName = item.food?.dish_name?.trim() || "Untitled dish";
    const key = rawName.toLowerCase();

    if (item.rating !== null) {
      totalRatingSum += Number(item.rating);
      totalRatingCount += 1;
    }

    let agg = dishMap.get(key);
    if (!agg) {
      agg = {
        key,
        displayName: rawName,
        count: 0,
        ratingSum: 0,
        ratingCount: 0,
        prices: [],
        tagCounts: new Map(),
        latestPhotoUrl: null,
      };
      dishMap.set(key, agg);
    }

    if (
      agg.displayName === agg.displayName.toLowerCase() &&
      rawName !== rawName.toLowerCase()
    ) {
      agg.displayName = rawName;
    }

    agg.count += 1;
    if (item.rating !== null) {
      agg.ratingSum += Number(item.rating);
      agg.ratingCount += 1;
    }
    if (item.food?.price_inr !== null && item.food?.price_inr !== undefined) {
      agg.prices.push(item.food.price_inr);
    }
    if (!agg.latestPhotoUrl && item.food?.photo_url) {
      agg.latestPhotoUrl = item.food.photo_url;
    }
    for (const tag of item.food?.tags ?? []) {
      agg.tagCounts.set(tag, (agg.tagCounts.get(tag) ?? 0) + 1);
    }
  }

  const rankedDishes = Array.from(dishMap.values())
    .map((agg) => ({
      ...agg,
      avgRating: agg.ratingCount > 0 ? agg.ratingSum / agg.ratingCount : null,
      priceRange: formatPriceRange(agg.prices),
      topTags: Array.from(agg.tagCounts.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([tag]) => tag),
    }))
    .sort((a, b) => {
      const avgA = a.avgRating ?? -1;
      const avgB = b.avgRating ?? -1;
      if (avgB !== avgA) return avgB - avgA;
      return b.count - a.count;
    });

  const menuDisplayItems: SpotMenuDisplayItem[] = (menuRows ?? []).map(
    (item) => {
      const stats = dishMap.get(item.name.trim().toLowerCase());
      return {
        id: item.id,
        name: item.name,
        category: item.category,
        price_inr: item.price_inr,
        is_veg: item.is_veg,
        is_signature: item.is_signature,
        avgRating:
          stats && stats.ratingCount > 0
            ? stats.ratingSum / stats.ratingCount
            : null,
        logCount: stats?.count ?? 0,
        wishlistId: dishWishlistMap.get(item.name.trim().toLowerCase()) ?? null,
      };
    }
  );

  const overallAvg =
    totalRatingCount > 0 ? totalRatingSum / totalRatingCount : null;
  const locationText = [place.area, place.city].filter(Boolean).join(", ");
  const hasCoords =
    typeof place.lat === "number" &&
    typeof place.lng === "number" &&
    Number.isFinite(place.lat) &&
    Number.isFinite(place.lng);

  return (
    <div className="space-y-8">
      {justLogged && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-success-border bg-success-bg px-4 py-3 text-sm font-medium text-success"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Dish logged! Your entry is now live below.</span>
        </div>
      )}

      {/* Spot header */}
      <section className="space-y-5 rounded-2xl border border-border bg-surface p-6 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 space-y-1.5">
            <h1 className="break-words font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              {place.name}
            </h1>
            <p className="flex flex-wrap items-center gap-1.5 text-sm text-muted">
              <MapPin
                className="h-4 w-4 shrink-0 text-accent"
                aria-hidden="true"
              />
              <span className="break-words">{locationText}</span>
            </p>
            {place.cuisine && (
              <p className="text-xs font-medium text-muted">{place.cuisine}</p>
            )}
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <WishlistButton
              placeId={place.id}
              initialWishlistId={spotWishlistId}
              currentUserId={userId}
              redirectPath={`/spot/${place.id}`}
              variant="full"
            />
            <Link
              href={`/log?spot=${place.id}`}
              className="inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-full bg-accent px-5 text-sm font-medium text-accent-fg transition-colors hover:bg-accent-hover sm:min-h-10"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Log a dish here
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 border-t border-border pt-4 sm:flex sm:flex-wrap sm:gap-3">
          <div className="rounded-xl border border-border bg-surface-muted px-3 py-2 sm:min-w-28 sm:px-4">
            <p className="text-lg font-semibold text-foreground">
              {overallAvg !== null ? `${overallAvg.toFixed(1)} ★` : "—"}
            </p>
            <p className="text-xs text-muted">Overall rating</p>
          </div>

          <div className="rounded-xl border border-border bg-surface-muted px-3 py-2 sm:min-w-24 sm:px-4">
            <p className="text-lg font-semibold text-foreground">
              {menuDisplayItems.length}
            </p>
            <p className="text-xs text-muted">
              {menuDisplayItems.length === 1 ? "Menu item" : "Menu items"}
            </p>
          </div>

          <div className="rounded-xl border border-border bg-surface-muted px-3 py-2 sm:min-w-24 sm:px-4">
            <p className="text-lg font-semibold text-foreground">
              {items.length}
            </p>
            <p className="text-xs text-muted">
              {items.length === 1 ? "Dish log" : "Dish logs"}
            </p>
          </div>
        </div>
      </section>

      {/* Interactive Full Menu Browser + Bulk Importer */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-semibold tracking-tight text-foreground">
            Menu ({menuDisplayItems.length})
          </h2>
          <AddMenuItemForm placeId={place.id} currentUserId={userId} />
        </div>

        <SpotMenuBrowser
          placeId={place.id}
          items={menuDisplayItems}
          currentUserId={userId}
        />
      </section>

      {/* Optional Spot Map */}
      {hasCoords && (
        <SpotMap lat={place.lat!} lng={place.lng!} name={place.name} />
      )}

      {/* Dish-level ranked breakdown */}
      {rankedDishes.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-lg font-semibold tracking-tight text-foreground">
            Dishes Ranked at This Spot
          </h2>

          <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-surface">
            {rankedDishes.map((dish, idx) => (
              <li
                key={dish.key}
                className="flex items-start gap-3 p-4 sm:items-center sm:gap-4 sm:p-5"
              >
                <span className="mt-1 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-border bg-surface-muted font-mono text-xs font-semibold text-muted sm:mt-0">
                  {idx + 1}
                </span>

                {dish.latestPhotoUrl && (
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-border bg-surface-muted sm:h-16 sm:w-16">
                    <Image
                      src={dish.latestPhotoUrl}
                      alt={dish.displayName}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  </div>
                )}

                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="break-words text-sm font-semibold text-foreground sm:text-base">
                      {dish.displayName}
                    </h3>

                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      {dish.avgRating !== null && (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-muted px-2.5 py-0.5 text-xs font-semibold text-foreground">
                          <StarDisplay
                            rating={dish.avgRating}
                            size="sm"
                            idPrefix={`agg-${idx}`}
                          />
                          {dish.avgRating.toFixed(1)} ★
                        </span>
                      )}
                      {dish.priceRange && (
                        <span className="rounded-full border border-border bg-surface-muted px-2.5 py-0.5 text-xs font-medium text-foreground">
                          {dish.priceRange}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-muted">
                    <span>
                      {dish.count} {dish.count === 1 ? "log" : "logs"}
                    </span>
                    {dish.topTags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded border border-border bg-surface-muted px-1.5 py-0.5"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Chronological recent logs */}
      {items.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-lg font-semibold tracking-tight text-foreground">
            Recent Logs
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {items.map((entry) => (
              <EntryCard
                key={entry.id}
                entry={entry}
                showAuthor
                showSpot={false}
                currentUserId={userId}
                initialWishlistId={
                  dishWishlistMap.get(
                    (entry.food?.dish_name ?? "").trim().toLowerCase()
                  ) ?? null
                }
                redirectPath={`/spot/${place.id}`}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function SpotSkeleton() {
  return (
    <div className="space-y-6" aria-label="Loading spot" aria-busy="true">
      <div className="h-44 rounded-2xl border border-border bg-surface p-6" />
      <div className="h-56 rounded-2xl border border-border bg-surface p-6" />
    </div>
  );
}

export default function SpotPage({ params, searchParams }: SpotPageProps) {
  return (
    <Suspense fallback={<SpotSkeleton />}>
      <SpotContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}
