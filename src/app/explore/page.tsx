import {
  ChevronLeft,
  ChevronRight,
  MapPin,
  Plus,
  Search,
  Star,
  Users,
  Utensils,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Avatar } from "@/components/avatar";
import { CuratorBadge } from "@/components/curator-badge";
import { EntryCard, type FoodFeedItem } from "@/components/entry-card";
import {
  ExploreSearchBar,
  type ExploreTab,
} from "@/components/explore-search-bar";
import { ExternalPlacesSearch } from "@/components/external-places-search";
import { FollowButton } from "@/components/follow-button";
import { VegIndicator } from "@/components/veg-indicator";
import { WishlistButton } from "@/components/wishlist-button";
import { getAuthSession } from "@/lib/auth";
import {
  MAJOR_CITIES,
  normalizeCityAlias,
  normalizeSearchQueryWithCityAliases,
} from "@/lib/external-places";
import { createClient } from "@/lib/supabase/server";
import { formatInr, normalizeTagSlug } from "@/lib/validators";

export const metadata: Metadata = {
  title: "Explore",
  description:
    "Discover restaurants, full menus, dishes, and friends across India on Slateline.",
};

const SPOTS_PER_PAGE = 24;

type ExplorePageProps = {
  searchParams: Promise<{
    q?: string | string[];
    tab?: string | string[];
    city?: string | string[];
    page?: string | string[];
  }>;
};

type SpotCardData = {
  id: string;
  name: string;
  area: string | null;
  city: string;
  cuisine: string | null;
  logCount: number;
  menuCount: number;
  avgRating: number | null;
};

type MenuItemResult = {
  id: string;
  name: string;
  category: string;
  price_inr: number | null;
  is_veg: boolean | null;
  is_signature: boolean;
  place: {
    id: string;
    name: string;
    area: string | null;
    city: string;
  } | null;
};

type PersonCardData = {
  id: string;
  username: string;
  display_name: string | null;
  city: string | null;
  avatar_url: string | null;
  curator_badge: string | null;
};

function sanitizeSearch(raw: string): string {
  return raw.replace(/[%,()\\*]/g, " ").replace(/\s+/g, " ").trim();
}

function buildExploreHref({
  q,
  tab,
  city,
  page,
}: {
  q?: string;
  tab?: ExploreTab;
  city?: string;
  page?: number;
}) {
  const params = new URLSearchParams();
  if (q && q.trim()) params.set("q", q.trim());
  if (tab && tab !== "all") params.set("tab", tab);
  if (city && city !== "All") params.set("city", city);
  if (page && page > 1) params.set("page", String(page));
  const qs = params.toString();
  return qs ? `/explore?${qs}` : "/explore";
}

function SpotResultCard({
  spot,
  wishlistId = null,
  currentUserId = null,
}: {
  spot: SpotCardData;
  wishlistId?: string | null;
  currentUserId?: string | null;
}) {
  const location = [spot.area, spot.city].filter(Boolean).join(", ");
  return (
    <div className="flex flex-col justify-between gap-3 rounded-xl border border-border bg-surface p-4 transition-colors hover:border-border-strong sm:p-5">
      <div className="flex items-start justify-between gap-2">
        <Link href={`/spot/${spot.id}`} className="min-w-0 flex-1 space-y-1">
          <h3 className="break-words text-base font-semibold tracking-tight text-foreground hover:text-accent">
            {spot.name}
          </h3>
          <p className="flex flex-wrap items-center gap-1 text-sm text-muted">
            <MapPin
              className="h-3.5 w-3.5 shrink-0 text-accent"
              aria-hidden="true"
            />
            <span className="break-words">{location}</span>
          </p>
          {spot.cuisine && (
            <p className="truncate text-xs text-muted">{spot.cuisine}</p>
          )}
        </Link>

        <WishlistButton
          placeId={spot.id}
          initialWishlistId={wishlistId}
          currentUserId={currentUserId}
          redirectPath="/explore"
          variant="compact"
        />
      </div>

      <Link
        href={`/spot/${spot.id}`}
        className="flex flex-wrap items-center gap-2 border-t border-border pt-3 text-xs text-muted"
      >
        {spot.avgRating !== null && (
          <span className="inline-flex items-center gap-1 rounded-full border border-border bg-surface-muted px-2.5 py-0.5 font-semibold text-foreground">
            <Star
              className="h-3 w-3 fill-accent text-accent"
              aria-hidden="true"
            />
            {spot.avgRating.toFixed(1)}
          </span>
        )}
        <span>
          {spot.menuCount} {spot.menuCount === 1 ? "dish" : "dishes"} on menu
        </span>
        <span>·</span>
        <span>
          {spot.logCount} {spot.logCount === 1 ? "log" : "logs"}
        </span>
      </Link>
    </div>
  );
}

function MenuItemResultRow({ item }: { item: MenuItemResult }) {
  if (!item.place) return null;
  const logHref = `/log?spot=${item.place.id}&dish=${encodeURIComponent(
    item.name
  )}&price=${item.price_inr ?? ""}`;

  return (
    <li className="flex items-center justify-between gap-3 p-4">
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <VegIndicator isVeg={item.is_veg} />
          <span className="break-words text-sm font-semibold text-foreground">
            {item.name}
          </span>
          {item.is_signature && (
            <span className="rounded-full border border-accent/30 bg-accent-soft px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-accent-soft-fg">
              Signature
            </span>
          )}
          {item.price_inr !== null && (
            <span className="text-xs font-medium text-foreground/90">
              {formatInr(item.price_inr)}
            </span>
          )}
        </div>

        <Link
          href={`/spot/${item.place.id}`}
          className="inline-flex max-w-full flex-wrap items-center gap-1 text-xs text-muted hover:text-accent"
        >
          <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
          <span className="truncate font-medium text-foreground/85 underline-offset-2 hover:underline">
            {item.place.name}
          </span>
          <span>
            · {[item.place.area, item.place.city].filter(Boolean).join(", ")}
          </span>
        </Link>
      </div>

      <Link
        href={logHref}
        aria-label={`Log ${item.name} at ${item.place.name}`}
        className="inline-flex min-h-11 shrink-0 items-center justify-center gap-1 rounded-full border border-border bg-background px-3.5 text-xs font-medium text-foreground transition-colors hover:border-accent hover:text-accent sm:min-h-8"
      >
        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
        Log
      </Link>
    </li>
  );
}

function PersonResultCard({
  person,
  currentUserId,
  viewerFollowingSet,
}: {
  person: PersonCardData;
  currentUserId: string | null;
  viewerFollowingSet: Set<string>;
}) {
  const displayName = person.display_name || person.username;

  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-surface p-4">
      <Link
        href={`/u/${person.username}`}
        className="group flex min-w-0 flex-1 items-center gap-3"
      >
        <Avatar src={person.avatar_url} name={displayName} size="md" />
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <p className="truncate text-sm font-semibold text-foreground transition-colors group-hover:text-accent">
              {displayName}
            </p>
            <CuratorBadge badge={person.curator_badge} compact />
          </div>
          <div className="flex flex-wrap items-center gap-x-2 text-xs text-muted">
            <span className="truncate font-mono">@{person.username}</span>
            {person.city && (
              <span className="inline-flex items-center gap-0.5 truncate">
                <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                {person.city}
              </span>
            )}
          </div>
        </div>
      </Link>

      <FollowButton
        targetUserId={person.id}
        targetUsername={person.username}
        initialIsFollowing={viewerFollowingSet.has(person.id)}
        currentUserId={currentUserId}
        size="sm"
      />
    </div>
  );
}

async function aggregateSpots(
  supabase: Awaited<ReturnType<typeof createClient>>,
  places: {
    id: string;
    name: string;
    area: string | null;
    city: string;
    cuisine: string | null;
  }[]
): Promise<SpotCardData[]> {
  if (places.length === 0) return [];

  const placeIds = places.map((p) => p.id);
  const [{ data: foodRows }, { data: menuRows }] = await Promise.all([
    supabase
      .from("food_entries")
      .select("place_id, entries ( rating, mode )")
      .in("place_id", placeIds),
    supabase.from("menu_items").select("place_id").in("place_id", placeIds),
  ]);

  const stats = new Map<string, { count: number; sum: number; rCount: number }>();
  for (const row of foodRows ?? []) {
    const entry = Array.isArray(row.entries) ? row.entries[0] : row.entries;
    if (!entry || entry.mode !== "food") continue;
    const prev = stats.get(row.place_id) ?? { count: 0, sum: 0, rCount: 0 };
    prev.count += 1;
    if (entry.rating !== null) {
      prev.sum += Number(entry.rating);
      prev.rCount += 1;
    }
    stats.set(row.place_id, prev);
  }

  const menuCounts = new Map<string, number>();
  for (const row of menuRows ?? []) {
    menuCounts.set(row.place_id, (menuCounts.get(row.place_id) ?? 0) + 1);
  }

  return places.map((place) => {
    const s = stats.get(place.id);
    return {
      ...place,
      logCount: s?.count ?? 0,
      menuCount: menuCounts.get(place.id) ?? 0,
      avgRating: s && s.rCount > 0 ? s.sum / s.rCount : null,
    };
  });
}

async function ExploreContent({ searchParams }: ExplorePageProps) {
  const resolved = await searchParams;
  const rawQ = Array.isArray(resolved.q) ? resolved.q[0] : resolved.q;
  const rawTab = Array.isArray(resolved.tab) ? resolved.tab[0] : resolved.tab;
  const rawCity = Array.isArray(resolved.city) ? resolved.city[0] : resolved.city;
  const rawPage = Array.isArray(resolved.page) ? resolved.page[0] : resolved.page;

  const queryText = rawQ?.trim() ?? "";
  const sanitized = sanitizeSearch(queryText);
  const {
    fullQuery: aliasedQuery,
    cityHint: queryCityHint,
    tokens: queryTokens,
  } = normalizeSearchQueryWithCityAliases(queryText);
  const effectiveSearchTerm = aliasedQuery || sanitized;
  const tagSlug = normalizeTagSlug(queryText);
  const activeCity = rawCity?.trim() ? normalizeCityAlias(rawCity.trim()) : "All";
  const currentPage = Math.max(1, Number.parseInt(rawPage ?? "1", 10) || 1);

  const activeTab: ExploreTab =
    rawTab === "dishes" || rawTab === "spots" || rawTab === "people"
      ? rawTab
      : "all";

  const supabase = await createClient();
  const [{ userId }, { data: allCityRows }] = await Promise.all([
    getAuthSession(),
    supabase.from("places").select("city").limit(500),
  ]);

  // Distinct city pills ordered with major Indian cities first
  const extraCities = new Set<string>();
  for (const row of allCityRows ?? []) {
    const c = row.city?.trim();
    if (c && !(MAJOR_CITIES as readonly string[]).includes(c)) {
      extraCities.add(c);
    }
  }
  const cityPills = [
    "All",
    ...MAJOR_CITIES,
    ...Array.from(extraCities).sort((a, b) => a.localeCompare(b)),
  ];

  const viewerFollowingSet = new Set<string>();
  const viewerSpotWishlistMap = new Map<string, string>();
  if (userId) {
    const [{ data: followRows }, { data: wishlistRows }] = await Promise.all([
      supabase
        .from("follows")
        .select("following_id")
        .eq("follower_id", userId),
      supabase
        .from("wishlist_items")
        .select("id, place_id")
        .eq("user_id", userId)
        .is("dish_name", null),
    ]);
    for (const row of followRows ?? []) {
      viewerFollowingSet.add(row.following_id);
    }
    for (const row of wishlistRows ?? []) {
      viewerSpotWishlistMap.set(row.place_id, row.id);
    }
  }

  const cityFilterBar = (
    <nav
      aria-label="Filter places by city"
      className="flex items-center gap-2 overflow-x-auto pb-1"
    >
      {cityPills.map((city) => {
        const isActive = activeCity.toLowerCase() === city.toLowerCase();
        return (
          <Link
            key={city}
            href={buildExploreHref({ q: queryText, tab: activeTab, city, page: 1 })}
            aria-current={isActive ? "true" : undefined}
            className={`inline-flex min-h-11 shrink-0 items-center rounded-full border px-3.5 text-xs font-medium whitespace-nowrap transition-colors sm:min-h-8 ${
              isActive
                ? "border-accent/40 bg-accent-soft text-accent-soft-fg"
                : "border-border bg-surface text-muted hover:border-border-strong hover:text-foreground"
            }`}
          >
            {city === "All" ? "All cities" : city}
          </Link>
        );
      })}
    </nav>
  );

  // Empty query → paginated Discovery showcase
  if (!sanitized) {
    const from = (currentPage - 1) * SPOTS_PER_PAGE;
    const to = from + SPOTS_PER_PAGE - 1;

    const shouldLoadSpots = activeTab === "all" || activeTab === "spots";
    const shouldLoadPeople = activeTab === "all" || activeTab === "people";

    const [placesRes, peopleRes] = await Promise.all([
      shouldLoadSpots
        ? (() => {
            let q = supabase
              .from("places")
              .select("id, name, area, city, cuisine", { count: "exact" })
              .order("city", { ascending: true })
              .order("name", { ascending: true })
              .range(from, to);
            if (activeCity !== "All") {
              q = q.ilike("city", activeCity);
            }
            return q;
          })()
        : Promise.resolve({ data: [], count: 0 }),
      shouldLoadPeople
        ? supabase
            .from("profiles")
            .select("id, username, display_name, city, avatar_url, curator_badge")
            .order("created_at", { ascending: false })
            .limit(12)
        : Promise.resolve({ data: [] }),
    ]);

    const totalSpots = placesRes.count ?? 0;
    const totalPages = Math.max(1, Math.ceil(totalSpots / SPOTS_PER_PAGE));
    const spots = await aggregateSpots(supabase, placesRes.data ?? []);
    const people: PersonCardData[] = peopleRes.data ?? [];

    return (
      <div className="space-y-6">
        <ExploreSearchBar
          initialQuery={queryText}
          activeTab={activeTab}
          activeCity={activeCity}
        />

        {cityFilterBar}

        {shouldLoadSpots && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-semibold tracking-tight text-foreground">
                {activeCity === "All"
                  ? `Places & Full Menus (${totalSpots})`
                  : `${activeCity} Places & Menus (${totalSpots})`}
              </h2>
              {totalPages > 1 && (
                <span className="text-xs text-muted">
                  Page {currentPage} of {totalPages}
                </span>
              )}
            </div>

            {spots.length === 0 ? (
              <div className="rounded-2xl border border-border bg-surface px-6 py-10 text-center">
                <MapPin
                  className="mx-auto mb-2 h-5 w-5 text-muted"
                  aria-hidden="true"
                />
                <p className="text-sm font-medium text-foreground">
                  No spots listed in {activeCity} yet
                </p>
                <p className="mt-1 text-xs text-muted">
                  Search above to import from OpenStreetMap or add one when
                  logging a dish.
                </p>
              </div>
            ) : (
              <>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {spots.map((spot) => (
                    <SpotResultCard
                      key={spot.id}
                      spot={spot}
                      wishlistId={viewerSpotWishlistMap.get(spot.id) ?? null}
                      currentUserId={userId}
                    />
                  ))}
                </div>

                {totalPages > 1 && (
                  <div className="flex items-center justify-between gap-3 pt-2">
                    {currentPage > 1 ? (
                      <Link
                        href={buildExploreHref({
                          tab: activeTab,
                          city: activeCity,
                          page: currentPage - 1,
                        })}
                        className="inline-flex min-h-11 items-center gap-1 rounded-full border border-border bg-surface px-4 text-xs font-medium text-foreground hover:border-border-strong sm:min-h-9"
                      >
                        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                        Previous
                      </Link>
                    ) : (
                      <span />
                    )}

                    {currentPage < totalPages && (
                      <Link
                        href={buildExploreHref({
                          tab: activeTab,
                          city: activeCity,
                          page: currentPage + 1,
                        })}
                        className="inline-flex min-h-11 items-center gap-1 rounded-full border border-border bg-surface px-4 text-xs font-medium text-foreground hover:border-border-strong sm:min-h-9"
                      >
                        Next
                        <ChevronRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    )}
                  </div>
                )}
              </>
            )}
          </section>
        )}

        {shouldLoadPeople && (
          <section className="space-y-4">
            <h2 className="text-lg font-semibold tracking-tight text-foreground">
              People on Slateline
            </h2>
            {people.length === 0 ? (
              <div className="rounded-2xl border border-border bg-surface px-6 py-10 text-center">
                <Users
                  className="mx-auto mb-2 h-5 w-5 text-muted"
                  aria-hidden="true"
                />
                <p className="text-sm font-medium text-foreground">
                  No profiles yet
                </p>
                <p className="mt-1 text-xs text-muted">
                  Sign up to claim your handle and appear in Discovery.
                </p>
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {people.map((person) => (
                  <PersonResultCard
                    key={person.id}
                    person={person}
                    currentUserId={userId}
                    viewerFollowingSet={viewerFollowingSet}
                  />
                ))}
              </div>
            )}
          </section>
        )}

        {activeTab === "dishes" && (
          <div className="rounded-2xl border border-border bg-surface px-6 py-12 text-center">
            <Search
              className="mx-auto mb-2 h-5 w-5 text-muted"
              aria-hidden="true"
            />
            <p className="text-sm font-medium text-foreground">
              Search dishes across 990+ menu items and logs
            </p>
            <p className="mt-1 text-xs text-muted">
              Try &ldquo;biryani&rdquo;, &ldquo;benne dosa&rdquo;, &ldquo;bun
              maska&rdquo;, or &ldquo;laal maas&rdquo;.
            </p>
          </div>
        )}
      </div>
    );
  }

  // Non-empty search → parallel local search + external OSM component
  const shouldSearchDishes = activeTab === "all" || activeTab === "dishes";
  const shouldSearchSpots = activeTab === "all" || activeTab === "spots";
  const shouldSearchPeople = activeTab === "all" || activeTab === "people";

  const [dishRowsRes, menuRowsRes, spotRowsRes, peopleRowsRes] =
    await Promise.all([
      shouldSearchDishes
        ? (() => {
            const term = queryTokens[0] || effectiveSearchTerm;
            const filters = [`dish_name.ilike.%${term}%`];
            if (sanitized && sanitized !== term) {
              filters.push(`dish_name.ilike.%${sanitized}%`);
            }
            if (tagSlug) filters.push(`tags.cs.{${tagSlug}}`);
            return supabase
              .from("food_entries")
              .select(
                `
                entry_id,
                dish_name,
                price_inr,
                photo_url,
                tags,
                places (
                  id,
                  name,
                  area,
                  city
                ),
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
              .or(filters.join(","))
              .limit(30);
          })()
        : Promise.resolve({ data: [] }),
      shouldSearchDishes
        ? supabase
            .from("menu_items")
            .select(
              `
              id,
              name,
              category,
              price_inr,
              is_veg,
              is_signature,
              places (
                id,
                name,
                area,
                city
              )
            `
            )
            .ilike("name", `%${queryTokens[0] || effectiveSearchTerm}%`)
            .order("is_signature", { ascending: false })
            .order("name", { ascending: true })
            .limit(40)
        : Promise.resolve({ data: [] }),
      shouldSearchSpots
        ? (() => {
            const primaryToken = queryTokens[0] || effectiveSearchTerm;
            let q = supabase
              .from("places")
              .select("id, name, area, city, cuisine")
              .or(
                `name.ilike.%${primaryToken}%,area.ilike.%${primaryToken}%,city.ilike.%${primaryToken}%,cuisine.ilike.%${primaryToken}%`
              )
              .order("name", { ascending: true })
              .limit(40);
            if (activeCity !== "All") {
              q = q.ilike("city", activeCity);
            } else if (queryCityHint && queryTokens.length > 0 && queryTokens[0].toLowerCase() !== queryCityHint.toLowerCase()) {
              q = q.ilike("city", queryCityHint);
            }
            return q;
          })()
        : Promise.resolve({ data: [] }),
      shouldSearchPeople
        ? supabase
            .from("profiles")
            .select("id, username, display_name, city, avatar_url, curator_badge")
            .or(
              `username.ilike.%${sanitized.replace(/^@/, "")}%,display_name.ilike.%${sanitized}%`
            )
            .order("username", { ascending: true })
            .limit(20)
        : Promise.resolve({ data: [] }),
    ]);

  const dishItems: FoodFeedItem[] = [];
  for (const row of dishRowsRes.data ?? []) {
    const entry = Array.isArray(row.entries) ? row.entries[0] : row.entries;
    if (!entry || entry.mode !== "food") continue;
    const profile = Array.isArray(entry.profiles)
      ? entry.profiles[0]
      : entry.profiles;
    const place = Array.isArray(row.places) ? row.places[0] : row.places;
    if (
      activeCity !== "All" &&
      place?.city?.toLowerCase() !== activeCity.toLowerCase()
    ) {
      continue;
    }

    dishItems.push({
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
        place: place
          ? {
              id: place.id,
              name: place.name,
              area: place.area,
              city: place.city,
            }
          : null,
      },
    });
  }
  dishItems.sort((a, b) => b.created_at.localeCompare(a.created_at));

  const menuResults: MenuItemResult[] = (menuRowsRes.data ?? [])
    .map((row) => {
      const place = Array.isArray(row.places) ? row.places[0] : row.places;
      return {
        id: row.id,
        name: row.name,
        category: row.category,
        price_inr: row.price_inr,
        is_veg: row.is_veg,
        is_signature: row.is_signature,
        place: place
          ? {
              id: place.id,
              name: place.name,
              area: place.area,
              city: place.city,
            }
          : null,
      };
    })
    .filter((item) =>
      activeCity === "All"
        ? true
        : item.place?.city?.toLowerCase() === activeCity.toLowerCase()
    );

  const spotResults = await aggregateSpots(supabase, spotRowsRes.data ?? []);
  const peopleResults: PersonCardData[] = peopleRowsRes.data ?? [];

  const totalLocal =
    dishItems.length +
    menuResults.length +
    spotResults.length +
    peopleResults.length;

  return (
    <div className="space-y-6">
      <ExploreSearchBar
        initialQuery={queryText}
        activeTab={activeTab}
        activeCity={activeCity}
      />

      {cityFilterBar}

      {totalLocal === 0 && !shouldSearchSpots && (
        <div className="rounded-2xl border border-border bg-surface px-6 py-12 text-center">
          <Utensils
            className="mx-auto mb-3 h-5 w-5 text-muted"
            aria-hidden="true"
          />
          <p className="text-sm font-medium text-foreground">
            No results for &ldquo;{queryText}&rdquo;
          </p>
          <p className="mt-1 text-xs text-muted">
            Try a different dish name, area, city, or username.
          </p>
        </div>
      )}

      {shouldSearchDishes && menuResults.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-lg font-semibold tracking-tight text-foreground">
            On Menus ({menuResults.length})
          </h2>
          <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-surface">
            {menuResults.map((item) => (
              <MenuItemResultRow key={item.id} item={item} />
            ))}
          </ul>
        </section>
      )}

      {shouldSearchDishes && dishItems.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-lg font-semibold tracking-tight text-foreground">
            Logged Dishes ({dishItems.length})
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {dishItems.map((entry) => (
              <EntryCard
                key={entry.id}
                entry={entry}
                showAuthor
                showSpot
                currentUserId={userId}
              />
            ))}
          </div>
        </section>
      )}

      {shouldSearchSpots && spotResults.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-lg font-semibold tracking-tight text-foreground">
            Spots ({spotResults.length})
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {spotResults.map((spot) => (
              <SpotResultCard
                key={spot.id}
                spot={spot}
                wishlistId={viewerSpotWishlistMap.get(spot.id) ?? null}
                currentUserId={userId}
              />
            ))}
          </div>
        </section>
      )}

      {shouldSearchPeople && peopleResults.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-lg font-semibold tracking-tight text-foreground">
            People ({peopleResults.length})
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {peopleResults.map((person) => (
              <PersonResultCard
                key={person.id}
                person={person}
                currentUserId={userId}
                viewerFollowingSet={viewerFollowingSet}
              />
            ))}
          </div>
        </section>
      )}

      {/* Live OpenStreetMap search under All / Spots */}
      {shouldSearchSpots && (
        <ExternalPlacesSearch
          query={effectiveSearchTerm}
          city={activeCity !== "All" ? activeCity : (queryCityHint ?? "All")}
          currentUserId={userId}
        />
      )}
    </div>
  );
}

function ExploreSkeleton() {
  return (
    <div className="space-y-6" aria-label="Loading explore" aria-busy="true">
      <div className="h-11 rounded-xl border border-border bg-surface" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="h-32 rounded-xl border border-border bg-surface" />
        <div className="h-32 rounded-xl border border-border bg-surface" />
        <div className="h-32 rounded-xl border border-border bg-surface" />
      </div>
    </div>
  );
}

export default function ExplorePage({ searchParams }: ExplorePageProps) {
  return (
    <div className="space-y-8">
      <header className="space-y-1.5 border-b border-border pb-6">
        <h1 className="font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Explore
        </h1>
        <p className="max-w-xl text-sm leading-relaxed text-muted sm:text-base">
          Browse iconic Indian restaurants, full menus, logged dishes, and
          friends.
        </p>
      </header>

      <Suspense fallback={<ExploreSkeleton />}>
        <ExploreContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
