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
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { Avatar } from "@/components/avatar";
import { CuratorBadge } from "@/components/curator-badge";
import { EntryCard, type FoodFeedItem } from "@/components/entry-card";
import { ExploreFilters } from "@/components/explore-filters";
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
  assignUniqueImagesForPlaces,
  type EditorialImage,
  getEditorialImageForPlace,
} from "@/lib/editorial-images";
import {
  normalizeCityAlias,
  normalizeSearchQueryWithCityAliases,
} from "@/lib/external-places";
import { getCachedCityDirectory } from "@/lib/public-data";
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
    cuisine?: string | string[];
    diet?: string | string[];
    price?: string | string[];
    hasMenu?: string | string[];
    logged?: string | string[];
    sort?: string | string[];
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
  coverPhotoUrl: string | null;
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
  cuisine,
  diet,
  price,
  hasMenu,
  loggedOnly,
  sort,
}: {
  q?: string;
  tab?: ExploreTab;
  city?: string;
  page?: number;
  cuisine?: string;
  diet?: string;
  price?: string;
  hasMenu?: boolean;
  loggedOnly?: boolean;
  sort?: string;
}) {
  const params = new URLSearchParams();
  if (q && q.trim()) params.set("q", q.trim());
  if (tab && tab !== "all") params.set("tab", tab);
  if (city && city !== "All") params.set("city", city);
  if (cuisine) params.set("cuisine", cuisine);
  if (diet) params.set("diet", diet);
  if (price) params.set("price", price);
  if (hasMenu) params.set("hasMenu", "1");
  if (loggedOnly) params.set("logged", "1");
  if (sort && sort !== "popular") params.set("sort", sort);
  if (page && page > 1) params.set("page", String(page));
  const qs = params.toString();
  return qs ? `/explore?${qs}` : "/explore";
}

function SpotResultCard({
  spot,
  wishlistId = null,
  currentUserId = null,
  assignedImage,
}: {
  spot: SpotCardData;
  wishlistId?: string | null;
  currentUserId?: string | null;
  assignedImage?: EditorialImage;
}) {
  const location = [spot.area, spot.city].filter(Boolean).join(", ");
  const fallback =
    assignedImage ??
    getEditorialImageForPlace(spot.name, spot.cuisine, spot.city);
  const imgSrc =
    spot.coverPhotoUrl && spot.coverPhotoUrl.startsWith("https://")
      ? spot.coverPhotoUrl
      : fallback.src;
  const imgAlt =
    spot.coverPhotoUrl && spot.coverPhotoUrl.startsWith("https://")
      ? spot.name
      : fallback.alt;

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-xl border border-border bg-surface transition-all hover:border-accent/50 hover:shadow-sm">
      <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-border bg-surface-muted">
        <Link href={`/spot/${spot.id}`} className="relative block h-full w-full">
          <Image
            src={imgSrc}
            alt={imgAlt}
            fill
            quality={82}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
          <span className="absolute top-2.5 left-2.5 rounded-full bg-black/65 px-2.5 py-0.5 text-[10px] font-semibold tracking-wide text-white">
            {spot.city}
          </span>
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

      <div className="flex flex-1 flex-col justify-between gap-3 p-4">
        <div className="flex items-start justify-between gap-2">
          <Link href={`/spot/${spot.id}`} className="min-w-0 flex-1 space-y-1">
            <h3 className="break-words font-display text-base font-semibold tracking-tight text-foreground group-hover:text-accent">
              {spot.name}
            </h3>
            <p className="flex flex-wrap items-center gap-1 text-xs text-muted">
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
                className="h-3 w-3 fill-saffron text-saffron"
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
      .select("place_id, photo_url, entries ( rating, mode )")
      .in("place_id", placeIds),
    supabase.from("menu_items").select("place_id").in("place_id", placeIds),
  ]);

  const stats = new Map<
    string,
    { count: number; sum: number; rCount: number; coverPhotoUrl: string | null }
  >();
  for (const row of foodRows ?? []) {
    const entry = Array.isArray(row.entries) ? row.entries[0] : row.entries;
    if (!entry || entry.mode !== "food") continue;
    const prev = stats.get(row.place_id) ?? {
      count: 0,
      sum: 0,
      rCount: 0,
      coverPhotoUrl: null,
    };
    prev.count += 1;
    if (entry.rating !== null) {
      prev.sum += Number(entry.rating);
      prev.rCount += 1;
    }
    if (!prev.coverPhotoUrl && row.photo_url) {
      prev.coverPhotoUrl = row.photo_url;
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
      coverPhotoUrl: s?.coverPhotoUrl ?? null,
    };
  });
}

async function ExploreContent({ searchParams }: ExplorePageProps) {
  const resolved = await searchParams;
  const rawQ = Array.isArray(resolved.q) ? resolved.q[0] : resolved.q;
  const rawTab = Array.isArray(resolved.tab) ? resolved.tab[0] : resolved.tab;
  const rawCity = Array.isArray(resolved.city) ? resolved.city[0] : resolved.city;
  const rawPage = Array.isArray(resolved.page) ? resolved.page[0] : resolved.page;
  const rawCuisine = Array.isArray(resolved.cuisine)
    ? resolved.cuisine[0]
    : resolved.cuisine;
  const rawDiet = Array.isArray(resolved.diet) ? resolved.diet[0] : resolved.diet;
  const rawPrice = Array.isArray(resolved.price)
    ? resolved.price[0]
    : resolved.price;
  const rawHasMenu = Array.isArray(resolved.hasMenu)
    ? resolved.hasMenu[0]
    : resolved.hasMenu;
  const rawLogged = Array.isArray(resolved.logged)
    ? resolved.logged[0]
    : resolved.logged;
  const rawSort = Array.isArray(resolved.sort) ? resolved.sort[0] : resolved.sort;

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
  const cuisineFilter = rawCuisine?.trim().toLowerCase() ?? "";
  const dietFilter =
    rawDiet === "veg" || rawDiet === "nonveg" ? rawDiet : "";
  const priceFilter =
    rawPrice === "under150" ||
    rawPrice === "150to400" ||
    rawPrice === "400plus"
      ? rawPrice
      : "";
  const hasMenuOnly = rawHasMenu === "1";
  const loggedOnly = rawLogged === "1";
  const sortMode =
    rawSort === "rating" || rawSort === "name" || rawSort === "recent"
      ? rawSort
      : "popular";

  const activeTab: ExploreTab =
    rawTab === "dishes" || rawTab === "spots" || rawTab === "people"
      ? rawTab
      : "all";

  const filterState = {
    q: queryText,
    tab: activeTab,
    city: activeCity,
    cuisine: cuisineFilter,
    diet: dietFilter,
    price: priceFilter,
    hasMenu: hasMenuOnly,
    loggedOnly,
    sort: sortMode,
  };

  const priceMatches = (price: number | null | undefined) => {
    if (!priceFilter) return true;
    if (price === null || price === undefined) return false;
    if (priceFilter === "under150") return price < 150;
    if (priceFilter === "150to400") return price >= 150 && price <= 400;
    if (priceFilter === "400plus") return price > 400;
    return true;
  };

  const sortSpots = (list: SpotCardData[]) => {
    if (sortMode === "name") {
      return [...list].sort((a, b) => a.name.localeCompare(b.name));
    }
    if (sortMode === "rating") {
      return [...list].sort((a, b) => {
        const diff = (b.avgRating ?? -1) - (a.avgRating ?? -1);
        if (diff !== 0) return diff;
        if (b.logCount !== a.logCount) return b.logCount - a.logCount;
        return a.name.localeCompare(b.name);
      });
    }
    if (sortMode === "popular") {
      return [...list].sort((a, b) => {
        if (b.logCount !== a.logCount) return b.logCount - a.logCount;
        if (b.menuCount !== a.menuCount) return b.menuCount - a.menuCount;
        return a.name.localeCompare(b.name);
      });
    }
    return list;
  };

  const supabase = await createClient();
  const [{ userId, profile: viewerProfile }, cityDirectory] = await Promise.all([
    getAuthSession(),
    getCachedCityDirectory(),
  ]);
  const showVegShortcut =
    viewerProfile?.diet_preference === "veg" && !dietFilter;

  const { cityPills } = cityDirectory;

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
            href={buildExploreHref({
              q: queryText,
              tab: activeTab,
              city,
              page: 1,
              cuisine: cuisineFilter,
              diet: dietFilter,
              price: priceFilter,
              hasMenu: hasMenuOnly,
              loggedOnly,
              sort: sortMode,
            })}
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

    // Pre-filter candidate place IDs when menu/diet/price/logged/popular/rating filters need SQL scoping
    const needsMenuFilter = Boolean(dietFilter || priceFilter || hasMenuOnly);
    const needsLogFilter = loggedOnly;

    let restrictedPlaceIds: string[] | null = null;
    if (shouldLoadSpots && (needsMenuFilter || needsLogFilter)) {
      const [menuPlaceRes, logPlaceRes] = await Promise.all([
        needsMenuFilter
          ? (() => {
              let mq = supabase.from("menu_items").select("place_id");
              if (dietFilter === "veg") mq = mq.eq("is_veg", true);
              else if (dietFilter === "nonveg") mq = mq.eq("is_veg", false);
              if (priceFilter === "under150") mq = mq.lt("price_inr", 150);
              else if (priceFilter === "150to400")
                mq = mq.gte("price_inr", 150).lte("price_inr", 400);
              else if (priceFilter === "400plus") mq = mq.gt("price_inr", 400);
              return mq.limit(2000);
            })()
          : Promise.resolve({ data: null }),
        needsLogFilter
          ? supabase
              .from("food_entries")
              .select("place_id")
              .limit(2000)
          : Promise.resolve({ data: null }),
      ]);

      let idSet: Set<string> | null = null;
      if (needsMenuFilter) {
        idSet = new Set((menuPlaceRes.data ?? []).map((r) => r.place_id));
      }
      if (needsLogFilter) {
        const logIds = new Set((logPlaceRes.data ?? []).map((r) => r.place_id));
        idSet = idSet
          ? new Set(Array.from(idSet).filter((id) => logIds.has(id)))
          : logIds;
      }
      restrictedPlaceIds = idSet ? Array.from(idSet) : [];
    }

    const usePopularOrder =
      shouldLoadSpots &&
      (sortMode === "popular" || sortMode === "rating") &&
      restrictedPlaceIds === null;

    const [placesRes, peopleRes] = await Promise.all([
      shouldLoadSpots
        ? (() => {
            if (restrictedPlaceIds !== null && restrictedPlaceIds.length === 0) {
              return Promise.resolve({ data: [], count: 0 });
            }
            let q = supabase
              .from("places")
              .select("id, name, area, city, cuisine", { count: "exact" });
            if (activeCity !== "All") {
              q = q.ilike("city", activeCity);
            }
            if (cuisineFilter) {
              q = q.ilike("cuisine", `%${cuisineFilter}%`);
            }
            if (restrictedPlaceIds !== null) {
              q = q.in("id", restrictedPlaceIds.slice(0, 300));
            }
            if (sortMode === "recent") {
              q = q.order("created_at", { ascending: false });
            } else {
              q = q
                .order("city", { ascending: true })
                .order("name", { ascending: true });
            }
            return usePopularOrder
              ? q.limit(120)
              : q.range(from, to);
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
    const rawSpots = await aggregateSpots(supabase, placesRes.data ?? []);
    const spots = usePopularOrder
      ? sortSpots(rawSpots).slice(from, to + 1)
      : sortSpots(rawSpots);
    const spotImageMap = assignUniqueImagesForPlaces(
      spots,
      new Map(
        spots
          .filter((s) => s.coverPhotoUrl?.startsWith("https://"))
          .map((s) => [s.id, s.coverPhotoUrl!])
      )
    );
    const people: PersonCardData[] = peopleRes.data ?? [];

    return (
      <div className="space-y-6">
        <ExploreSearchBar
          initialQuery={queryText}
          activeTab={activeTab}
          activeCity={activeCity}
        />

        {cityFilterBar}

        {showVegShortcut && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-herb/40 bg-herb-soft px-3.5 py-2 text-xs text-herb-soft-fg">
            <span className="inline-flex items-center gap-2 font-medium">
              <VegIndicator isVeg />
              Want to see strictly vegetarian dishes &amp; spots?
            </span>
            <Link
              href={buildExploreHref({
                q: queryText,
                tab: activeTab,
                city: activeCity,
                page: 1,
                cuisine: cuisineFilter,
                diet: "veg",
                price: priceFilter,
                hasMenu: hasMenuOnly,
                loggedOnly,
                sort: sortMode,
              })}
              className="inline-flex min-h-8 items-center rounded-full border border-herb bg-surface px-3 font-semibold text-herb-soft-fg hover:opacity-90"
            >
              Apply my Veg filter
            </Link>
          </div>
        )}

        <ExploreFilters state={filterState} />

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
                      assignedImage={spotImageMap.get(spot.id)}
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
                          cuisine: cuisineFilter,
                          diet: dietFilter,
                          price: priceFilter,
                          hasMenu: hasMenuOnly,
                          loggedOnly,
                          sort: sortMode,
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
                          cuisine: cuisineFilter,
                          diet: dietFilter,
                          price: priceFilter,
                          hasMenu: hasMenuOnly,
                          loggedOnly,
                          sort: sortMode,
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
                  is_revisit,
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
            if (cuisineFilter) {
              q = q.ilike("cuisine", `%${cuisineFilter}%`);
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
      is_revisit: Boolean(entry.is_revisit),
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
  const filteredDishItems = dishItems.filter((item) =>
    priceMatches(item.food?.price_inr)
  );
  filteredDishItems.sort((a, b) =>
    sortMode === "rating"
      ? Number(b.rating ?? 0) - Number(a.rating ?? 0)
      : b.created_at.localeCompare(a.created_at)
  );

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
    .filter((item) => {
      if (
        activeCity !== "All" &&
        item.place?.city?.toLowerCase() !== activeCity.toLowerCase()
      ) {
        return false;
      }
      if (dietFilter === "veg" && item.is_veg !== true) return false;
      if (dietFilter === "nonveg" && item.is_veg !== false) return false;
      if (!priceMatches(item.price_inr)) return false;
      return true;
    });

  const rawSpotResults = await aggregateSpots(supabase, spotRowsRes.data ?? []);
  const spotResults = sortSpots(
    rawSpotResults.filter((spot) => {
      if (hasMenuOnly && spot.menuCount === 0) return false;
      if (loggedOnly && spot.logCount === 0) return false;
      return true;
    })
  );
  const searchSpotImageMap = assignUniqueImagesForPlaces(
    spotResults,
    new Map(
      spotResults
        .filter((s) => s.coverPhotoUrl?.startsWith("https://"))
        .map((s) => [s.id, s.coverPhotoUrl!])
    )
  );
  const peopleResults: PersonCardData[] = peopleRowsRes.data ?? [];

  const totalLocal =
    filteredDishItems.length +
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

      {showVegShortcut && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-herb/40 bg-herb-soft px-3.5 py-2 text-xs text-herb-soft-fg">
          <span className="inline-flex items-center gap-2 font-medium">
            <VegIndicator isVeg />
            Want to see strictly vegetarian dishes &amp; spots?
          </span>
          <Link
            href={buildExploreHref({
              q: queryText,
              tab: activeTab,
              city: activeCity,
              page: 1,
              cuisine: cuisineFilter,
              diet: "veg",
              price: priceFilter,
              hasMenu: hasMenuOnly,
              loggedOnly,
              sort: sortMode,
            })}
            className="inline-flex min-h-8 items-center rounded-full border border-herb bg-surface px-3 font-semibold text-herb-soft-fg hover:opacity-90"
          >
            Apply my Veg filter
          </Link>
        </div>
      )}

      <ExploreFilters state={filterState} />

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

      {shouldSearchDishes && filteredDishItems.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-lg font-semibold tracking-tight text-foreground">
            Logged Dishes ({filteredDishItems.length})
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {filteredDishItems.map((entry) => (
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
                assignedImage={searchSpotImageMap.get(spot.id)}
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
