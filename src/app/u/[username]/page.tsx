import {
  ArrowRight,
  Bookmark,
  CalendarDays,
  CalendarPlus,
  ListOrdered,
  MapPin,
  Pin,
  Plus,
  RotateCcw,
  Settings,
  Users,
  Utensils,
} from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { Avatar } from "@/components/avatar";
import { CopyLinkButton } from "@/components/copy-link-button";
import { CuratorBadge } from "@/components/curator-badge";
import { EntryCard, type FoodFeedItem } from "@/components/entry-card";
import { FollowButton } from "@/components/follow-button";
import { FoodDiaryView } from "@/components/food-diary-view";
import { HorizontalPillRail } from "@/components/horizontal-pill-rail";
import { StarDisplay } from "@/components/star-display";
import {
  WishlistItemCard,
  type WishlistDisplayItem,
} from "@/components/wishlist-item-card";
import { getAuthSession } from "@/lib/auth";
import { assignUniqueImagesForDishes } from "@/lib/editorial-images";
import { createPublicClient } from "@/lib/supabase/public";
import { createClient } from "@/lib/supabase/server";

type ProfileTab =
  | "dishes"
  | "diary"
  | "wishlist"
  | "lists"
  | "friends"
  | "followers"
  | "following";

type ProfilePageProps = {
  params: Promise<{ username: string }>;
  searchParams: Promise<{
    tab?: string | string[];
    year?: string | string[];
    month?: string | string[];
    minRating?: string | string[];
    city?: string | string[];
    revisits?: string | string[];
    reviewed?: string | string[];
  }>;
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ username: string }>;
}): Promise<Metadata> {
  const { username } = await params;
  const normalized = decodeURIComponent(username).trim().toLowerCase();

  const supabase = createPublicClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("id, username, display_name, bio, city")
    .eq("username", normalized)
    .maybeSingle();

  if (!profile) notFound();

  const { count: dishCount } = await supabase
    .from("entries")
    .select("id", { count: "exact", head: true })
    .eq("user_id", profile.id)
    .eq("mode", "food");

  const displayName = profile.display_name || `@${profile.username}`;
  const metaParts = [
    profile.city,
    `${dishCount ?? 0} ${dishCount === 1 ? "dish logged" : "dishes logged"}`,
    profile.bio,
  ]
    .filter(Boolean)
    .join(" · ");
  const description =
    metaParts || `Food diary, favorites, and lists for @${profile.username} on Slateline.`;

  return {
    title: profile.display_name
      ? `${profile.display_name} (@${profile.username})`
      : `@${profile.username}`,
    description,
    openGraph: {
      title: `${displayName} (@${profile.username}) | Slateline`,
      description,
      images: [
        {
          url: "/images/food/masala-dosa.webp",
          width: 1200,
          height: 900,
          alt: `${displayName} on Slateline`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${displayName} (@${profile.username})`,
      description,
      images: ["/images/food/masala-dosa.webp"],
    },
  };
}

type PersonSummary = {
  id: string;
  username: string;
  display_name: string | null;
  city: string | null;
  avatar_url: string | null;
  curator_badge: string | null;
};

function PersonListRow({
  person,
  currentUserId,
  viewerFollowingSet,
  isMutualFriend,
}: {
  person: PersonSummary;
  currentUserId: string | null;
  viewerFollowingSet: Set<string>;
  isMutualFriend: boolean;
}) {
  const displayName = person.display_name || person.username;

  return (
    <li className="flex items-center justify-between gap-3 p-4">
      <Link
        href={`/u/${person.username}`}
        className="group flex min-w-0 flex-1 items-center gap-3"
      >
        <Avatar src={person.avatar_url} name={displayName} size="md" />
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="truncate text-sm font-semibold text-foreground transition-colors group-hover:text-accent">
              {displayName}
            </p>
            <CuratorBadge badge={person.curator_badge} compact />
            {isMutualFriend && (
              <span className="shrink-0 rounded-full border border-accent/30 bg-accent-soft px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-accent-soft-fg">
                Friend
              </span>
            )}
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
    </li>
  );
}

async function ProfileContent({ params, searchParams }: ProfilePageProps) {
  await connection();
  const { username } = await params;
  const resolvedSearch = await searchParams;
  const rawTab = Array.isArray(resolvedSearch.tab)
    ? resolvedSearch.tab[0]
    : resolvedSearch.tab;
  const rawYear = Array.isArray(resolvedSearch.year)
    ? resolvedSearch.year[0]
    : resolvedSearch.year;
  const rawMonth = Array.isArray(resolvedSearch.month)
    ? resolvedSearch.month[0]
    : resolvedSearch.month;
  const rawMinRating = Array.isArray(resolvedSearch.minRating)
    ? resolvedSearch.minRating[0]
    : resolvedSearch.minRating;
  const rawCity = Array.isArray(resolvedSearch.city)
    ? resolvedSearch.city[0]
    : resolvedSearch.city;
  const rawRevisits = Array.isArray(resolvedSearch.revisits)
    ? resolvedSearch.revisits[0]
    : resolvedSearch.revisits;
  const rawReviewed = Array.isArray(resolvedSearch.reviewed)
    ? resolvedSearch.reviewed[0]
    : resolvedSearch.reviewed;
  const activeTab: ProfileTab =
    rawTab === "diary" ||
    rawTab === "wishlist" ||
    rawTab === "lists" ||
    rawTab === "friends" ||
    rawTab === "followers" ||
    rawTab === "following"
      ? rawTab
      : "dishes";

  const normalized = decodeURIComponent(username).trim().toLowerCase();
  const supabase = await createClient();

  const [{ data: profile }, { userId }] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, username, display_name, bio, city, avatar_url, curator_badge")
      .eq("username", normalized)
      .maybeSingle(),
    getAuthSession(),
  ]);

  if (!profile) notFound();

  const isSelf = Boolean(userId && userId === profile.id);

  const [
    dishesCountRes,
    wishlistCountRes,
    listsCountRes,
    followersIdsRes,
    followingIdsRes,
    viewerFollowingRes,
    favoritesRes,
    viewerWishlistRes,
  ] = await Promise.all([
    supabase
      .from("entries")
      .select("id", { count: "exact", head: true })
      .eq("user_id", profile.id)
      .eq("mode", "food"),
    supabase
      .from("wishlist_items")
      .select("id", { count: "exact", head: true })
      .eq("user_id", profile.id),
    supabase
      .from("lists")
      .select("id", { count: "exact", head: true })
      .eq("user_id", profile.id)
      .eq("mode", "food"),
    supabase
      .from("follows")
      .select("follower_id")
      .eq("following_id", profile.id)
      .order("created_at", { ascending: false })
      .limit(200),
    supabase
      .from("follows")
      .select("following_id")
      .eq("follower_id", profile.id)
      .order("created_at", { ascending: false })
      .limit(200),
    userId
      ? supabase
          .from("follows")
          .select("following_id")
          .eq("follower_id", userId)
      : Promise.resolve({ data: [] }),
    supabase
      .from("profile_favorites")
      .select(
        `
        position,
        entry_id,
        entries (
          id,
          rating,
          food_entries (
            dish_name,
            photo_url,
            places ( id, name, city )
          )
        )
      `
      )
      .eq("user_id", profile.id)
      .order("position", { ascending: true }),
    userId
      ? supabase
          .from("wishlist_items")
          .select("id, place_id, dish_name")
          .eq("user_id", userId)
      : Promise.resolve({ data: [] }),
  ]);

  const followerIds = (followersIdsRes.data ?? []).map((r) => r.follower_id);
  const followingIds = (followingIdsRes.data ?? []).map((r) => r.following_id);
  const followerSet = new Set(followerIds);
  const followingSet = new Set(followingIds);
  const mutualFriendIds = followingIds.filter((id) => followerSet.has(id));
  const mutualSet = new Set(mutualFriendIds);

  const dishesCount = dishesCountRes.count ?? 0;
  const wishlistCount = wishlistCountRes.count ?? 0;
  const listsCount = listsCountRes.count ?? 0;
  const friendsCount = mutualFriendIds.length;
  const followersCount = followerIds.length;
  const followingCount = followingIds.length;

  const viewerFollowingSet = new Set<string>(
    (viewerFollowingRes.data ?? []).map((row) => row.following_id)
  );
  const isFollowingProfile = viewerFollowingSet.has(profile.id);

  const viewerSavedKeyMap = new Map<string, string>();
  for (const row of viewerWishlistRes.data ?? []) {
    const key = `${row.place_id}::${(row.dish_name ?? "").trim().toLowerCase()}`;
    viewerSavedKeyMap.set(key, row.id);
  }

  const favoriteEntryIds = new Set<string>();
  const pinnedFavorites = (favoritesRes.data ?? [])
    .map((fav) => {
      favoriteEntryIds.add(fav.entry_id);
      const entry = Array.isArray(fav.entries) ? fav.entries[0] : fav.entries;
      const food = entry
        ? Array.isArray(entry.food_entries)
          ? entry.food_entries[0]
          : entry.food_entries
        : null;
      const place = food
        ? Array.isArray(food.places)
          ? food.places[0]
          : food.places
        : null;
      return {
        position: fav.position,
        entryId: fav.entry_id,
        rating: entry?.rating ?? null,
        dishName: food?.dish_name ?? "Dish",
        photoUrl: food?.photo_url ?? null,
        place,
      };
    })
    .slice(0, 4);

  const favoriteImageMap = assignUniqueImagesForDishes(
    pinnedFavorites.map((fav) => ({
      id: fav.entryId,
      dishName: fav.dishName,
      photoUrl: fav.photoUrl,
    }))
  );

  let dishItems: FoodFeedItem[] = [];
  let wishlistItems: WishlistDisplayItem[] = [];
  let userLists: { id: string; title: string; slug: string; itemCount: number }[] =
    [];
  let peopleList: PersonSummary[] = [];

  if (activeTab === "dishes" || activeTab === "diary") {
    const { data: entriesData } = await supabase
      .from("entries")
      .select(
        `
        id,
        user_id,
        rating,
        review,
        logged_date,
        is_revisit,
        created_at,
        food_entries (
          dish_name,
          price_inr,
          photo_url,
          tags,
          places ( id, name, area, city )
        )
      `
      )
      .eq("user_id", profile.id)
      .eq("mode", "food")
      .order("logged_date", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(100);

    dishItems = (entriesData ?? []).map((row) => {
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
        is_revisit: Boolean(row.is_revisit),
        created_at: row.created_at,
        profile: {
          username: profile.username,
          display_name: profile.display_name,
          avatar_url: profile.avatar_url,
          curator_badge: profile.curator_badge,
        },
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
  } else if (activeTab === "wishlist") {
    const { data } = await supabase
      .from("wishlist_items")
      .select(
        `
        id,
        user_id,
        place_id,
        menu_item_id,
        dish_name,
        price_inr,
        note,
        places ( id, name, area, city )
      `
      )
      .eq("user_id", profile.id)
      .order("created_at", { ascending: false });

    wishlistItems = (data ?? []).map((row) => {
      const place = Array.isArray(row.places) ? row.places[0] : row.places;
      return {
        id: row.id,
        user_id: row.user_id,
        place_id: row.place_id,
        menu_item_id: row.menu_item_id,
        dish_name: row.dish_name,
        price_inr: row.price_inr,
        note: row.note,
        place: place
          ? {
              id: place.id,
              name: place.name,
              area: place.area,
              city: place.city,
            }
          : null,
      };
    });
  } else if (activeTab === "lists") {
    const { data: listsData } = await supabase
      .from("lists")
      .select("id, title, slug, list_items ( id )")
      .eq("user_id", profile.id)
      .eq("mode", "food")
      .order("created_at", { ascending: false });

    userLists = (listsData ?? []).map((row) => ({
      id: row.id,
      title: row.title,
      slug: row.slug,
      itemCount: Array.isArray(row.list_items) ? row.list_items.length : 0,
    }));
  } else {
    const targetIds =
      activeTab === "friends"
        ? mutualFriendIds
        : activeTab === "followers"
          ? followerIds
          : followingIds;

    if (targetIds.length > 0) {
      const { data: profiles } = await supabase
        .from("profiles")
        .select("id, username, display_name, city, avatar_url, curator_badge")
        .in("id", targetIds);

      const map = new Map((profiles ?? []).map((p) => [p.id, p]));
      peopleList = targetIds
        .map((id) => map.get(id))
        .filter((p): p is PersonSummary => Boolean(p));
    }
  }

  const displayName = profile.display_name || profile.username;

  const statItems = [
    {
      id: "dishes" as const,
      label: "Dishes",
      count: dishesCount,
      href: `/u/${profile.username}`,
    },
    {
      id: "wishlist" as const,
      label: "Want to Try",
      count: wishlistCount,
      href: `/u/${profile.username}?tab=wishlist`,
    },
    {
      id: "lists" as const,
      label: "Lists",
      count: listsCount,
      href: `/u/${profile.username}?tab=lists`,
    },
    {
      id: "friends" as const,
      label: "Friends",
      count: friendsCount,
      href: `/u/${profile.username}?tab=friends`,
    },
    {
      id: "followers" as const,
      label: "Followers",
      count: followersCount,
      href: `/u/${profile.username}?tab=followers`,
    },
    {
      id: "following" as const,
      label: "Following",
      count: followingCount,
      href: `/u/${profile.username}?tab=following`,
    },
  ];

  const tabs: { id: ProfileTab; label: string; href: string }[] = [
    { id: "dishes", label: "Dishes", href: `/u/${profile.username}` },
    { id: "diary", label: "Diary", href: `/u/${profile.username}?tab=diary` },
    { id: "lists", label: "Lists", href: `/u/${profile.username}?tab=lists` },
    {
      id: "wishlist",
      label: "Want to Try",
      href: `/u/${profile.username}?tab=wishlist`,
    },
    {
      id: "friends",
      label: "Friends",
      href: `/u/${profile.username}?tab=friends`,
    },
    {
      id: "followers",
      label: "Followers",
      href: `/u/${profile.username}?tab=followers`,
    },
    {
      id: "following",
      label: "Following",
      href: `/u/${profile.username}?tab=following`,
    },
  ];

  return (
    <div className="space-y-6">
      <section className="space-y-5 rounded-2xl border border-border bg-surface p-6 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 items-start gap-4">
            <Avatar src={profile.avatar_url} name={displayName} size="lg" />

            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="break-words font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                  {displayName}
                </h1>
                <CuratorBadge badge={profile.curator_badge} />
                {!isSelf && userId && mutualSet.has(userId) && (
                  <span className="rounded-full border border-accent/30 bg-accent-soft px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-accent-soft-fg">
                    Friend
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
                <span className="break-all font-mono">@{profile.username}</span>
                {profile.city && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className="break-words">{profile.city}</span>
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <CopyLinkButton
              path={`/u/${profile.username}`}
              label="Share profile"
              size="sm"
            />
            {isSelf ? (
              <Link
                href="/settings"
                className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-border bg-background px-4 text-xs font-medium text-foreground transition-colors hover:border-border-strong sm:min-h-8"
              >
                <Settings className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
                Edit profile
              </Link>
            ) : (
              <FollowButton
                targetUserId={profile.id}
                targetUsername={profile.username}
                initialIsFollowing={isFollowingProfile}
                currentUserId={userId}
                size="sm"
              />
            )}
          </div>
        </div>

        {profile.bio && (
          <p className="max-w-2xl break-words text-sm leading-relaxed text-foreground/90">
            {profile.bio}
          </p>
        )}

        <div className="grid grid-cols-3 gap-2 border-t border-border pt-4 sm:grid-cols-6">
          {statItems.map((stat) => (
            <Link
              key={stat.id}
              href={stat.href}
              className={`rounded-xl border px-2.5 py-2 text-center transition-colors ${
                activeTab === stat.id
                  ? "border-accent/40 bg-accent-soft text-accent-soft-fg"
                  : "border-border bg-surface-muted text-foreground hover:border-border-strong"
              }`}
            >
              <p className="text-lg font-semibold leading-tight">{stat.count}</p>
              <p className="truncate text-[11px] opacity-80">{stat.label}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Top-4 Favorite Dishes Strip — photo-forward Letterboxd poster tiles */}
      {pinnedFavorites.length > 0 && (
        <section className="space-y-3">
          <h2 className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted">
            <Pin className="h-3.5 w-3.5 text-saffron" aria-hidden="true" />
            Favorite Dishes
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {pinnedFavorites.map((fav) => {
              const assigned = favoriteImageMap.get(fav.entryId);
              const imgSrc = assigned?.src ?? "/images/food/masala-dosa.webp";
              const imgAlt = assigned?.alt ?? fav.dishName;
              const revisitHref = fav.place
                ? `/log?spot=${fav.place.id}&dish=${encodeURIComponent(fav.dishName)}&revisit=1`
                : null;
              return (
                <div
                  key={fav.entryId}
                  className="group relative aspect-[4/5] w-full overflow-hidden rounded-xl border border-border bg-surface-muted transition-all hover:border-accent/50 hover:shadow-sm"
                >
                  <Link
                    href={
                      fav.place
                        ? `/spot/${fav.place.id}`
                        : `/u/${profile.username}`
                    }
                    className="relative block h-full w-full"
                  >
                    <Image
                      src={imgSrc}
                      alt={imgAlt}
                      fill
                      quality={82}
                      sizes="(max-width: 640px) 50vw, 25vw"
                      className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent"
                    />
                    <div className="absolute inset-x-0 bottom-0 space-y-1 p-3 text-[#FFFDF9]">
                      <p className="line-clamp-2 font-display text-sm font-semibold leading-snug">
                        {fav.dishName}
                      </p>
                      {fav.place && (
                        <p className="truncate text-[11px] text-white/80">
                          {fav.place.name}
                        </p>
                      )}
                      {fav.rating !== null && (
                        <StarDisplay
                          rating={Number(fav.rating)}
                          size="sm"
                          idPrefix={`fav-${fav.entryId}`}
                        />
                      )}
                    </div>
                  </Link>
                  {revisitHref && (
                    <Link
                      href={revisitHref}
                      aria-label={`Log or revisit ${fav.dishName}`}
                      className="pointer-events-none absolute top-2 right-2 z-10 hidden items-center gap-1 rounded-full border border-white/25 bg-black/75 px-2.5 py-1 text-[10px] font-semibold text-[#FFFDF9] opacity-0 transition-opacity hover:bg-accent hover:border-accent group-hover:pointer-events-auto group-hover:opacity-100 focus-visible:pointer-events-auto focus-visible:opacity-100 sm:inline-flex"
                    >
                      <RotateCcw className="h-3 w-3" aria-hidden="true" />
                      Revisit
                    </Link>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* URL-synced profile tabs */}
      <HorizontalPillRail
        as="nav"
        ariaLabel="Profile sections"
        fadeSurface="background"
        className="border-b border-border pb-3"
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <Link
              key={tab.id}
              href={tab.href}
              aria-current={isActive ? "page" : undefined}
              className={`inline-flex min-h-11 shrink-0 items-center rounded-full border px-4 text-xs font-medium whitespace-nowrap transition-colors sm:min-h-8 sm:px-3.5 ${
                isActive
                  ? "border-accent/40 bg-accent-soft text-accent-soft-fg"
                  : "border-border bg-surface text-muted hover:border-border-strong hover:text-foreground"
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </HorizontalPillRail>

      {activeTab === "dishes" ? (
        <div className="space-y-8">
          {/* Compact Recent Diary preview strip (Letterboxd profile overview style) */}
          <section className="space-y-3 rounded-2xl border border-border bg-surface p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
              <h2 className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted">
                <CalendarDays
                  className="h-3.5 w-3.5 text-accent"
                  aria-hidden="true"
                />
                Recent Diary
              </h2>
              <div className="flex flex-wrap items-center gap-3">
                {isSelf && (
                  <Link
                    href="/log?when=past"
                    className="inline-flex min-h-11 items-center gap-1 text-xs font-medium text-accent hover:underline sm:min-h-7"
                  >
                    <CalendarPlus className="h-3.5 w-3.5" aria-hidden="true" />
                    Log past meal
                  </Link>
                )}
                <Link
                  href={`/u/${profile.username}?tab=diary`}
                  className="inline-flex min-h-11 items-center gap-1 text-xs font-medium text-muted hover:text-foreground sm:min-h-7"
                >
                  Full diary
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>

            {dishItems.length === 0 ? (
              <p className="py-3 text-xs text-muted">
                No dated meals yet.{" "}
                {isSelf ? (
                  <Link
                    href="/log"
                    className="font-medium text-accent underline underline-offset-2"
                  >
                    Log your first dish
                  </Link>
                ) : (
                  "Meals logged here will appear chronologically."
                )}
              </p>
            ) : (
              <ul className="grid gap-2.5 sm:grid-cols-2">
                {dishItems.slice(0, 4).map((entry) => {
                  const dateObj = new Date(`${entry.logged_date}T00:00:00`);
                  const dayNum = entry.logged_date.split("-")[2] ?? "";
                  const monthShort = Number.isNaN(dateObj.getTime())
                    ? ""
                    : new Intl.DateTimeFormat("en-IN", { month: "short" })
                        .format(dateObj)
                        .toUpperCase();
                  const place = entry.food?.place;
                  return (
                    <li
                      key={`recent-diary-${entry.id}`}
                      className="flex items-center gap-3 rounded-xl border border-border bg-background px-3 py-2.5"
                    >
                      <div className="flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-lg border border-border bg-surface-muted leading-none">
                        <span className="font-mono text-xs font-semibold text-foreground">
                          {dayNum}
                        </span>
                        <span className="mt-0.5 text-[9px] font-semibold text-muted">
                          {monthShort}
                        </span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-foreground">
                          {entry.food?.dish_name}
                        </p>
                        {place && (
                          <Link
                            href={`/spot/${place.id}`}
                            className="block truncate text-xs text-muted hover:text-accent"
                          >
                            {place.name} · {place.city}
                          </Link>
                        )}
                      </div>
                      {entry.rating !== null && (
                        <div className="shrink-0">
                          <StarDisplay
                            rating={Number(entry.rating)}
                            size="sm"
                            idPrefix={`recent-d-${entry.id}`}
                          />
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section className="space-y-4">
            {dishItems.length === 0 ? (
              <div className="rounded-2xl border border-border bg-surface px-6 py-12 text-center">
                <Utensils
                  className="mx-auto mb-3 h-5 w-5 text-muted"
                  aria-hidden="true"
                />
                <p className="text-sm font-medium text-foreground">
                  No dishes logged yet
                </p>
                <p className="mt-1 text-sm text-muted">
                  When @{profile.username} logs a dish, it will appear here.
                </p>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {dishItems.map((entry) => {
                  const place = entry.food?.place;
                  const wishKey = place
                    ? `${place.id}::${(entry.food?.dish_name ?? "").trim().toLowerCase()}`
                    : "";
                  return (
                    <EntryCard
                      key={entry.id}
                      entry={entry}
                      showAuthor={false}
                      showSpot
                      currentUserId={userId}
                      showFavoriteToggle={isSelf}
                      initialIsFavorite={favoriteEntryIds.has(entry.id)}
                      initialWishlistId={viewerSavedKeyMap.get(wishKey) ?? null}
                      redirectPath={`/u/${profile.username}`}
                    />
                  );
                })}
              </div>
            )}
          </section>
        </div>
      ) : activeTab === "diary" ? (
        <FoodDiaryView
          entries={dishItems}
          isOwner={isSelf}
          basePath={`/u/${profile.username}?tab=diary`}
          initialYear={rawYear?.trim() ?? ""}
          initialMonth={rawMonth?.trim() ?? ""}
          initialMinRating={rawMinRating?.trim() ?? ""}
          initialCity={rawCity?.trim() ?? ""}
          initialRevisitOnly={rawRevisits === "1"}
          initialWithReview={rawReviewed === "1"}
        />
      ) : activeTab === "wishlist" ? (
        <section className="space-y-4">
          {isSelf && (
            <div className="flex justify-end">
              <Link
                href="/wishlist"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-border bg-background px-4 text-xs font-medium text-foreground hover:border-border-strong sm:min-h-8"
              >
                <Bookmark className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                Manage wishlist
              </Link>
            </div>
          )}

          {wishlistItems.length === 0 ? (
            <div className="rounded-2xl border border-border bg-surface px-6 py-12 text-center">
              <Bookmark
                className="mx-auto mb-3 h-5 w-5 text-muted"
                aria-hidden="true"
              />
              <p className="text-sm font-medium text-foreground">
                No saved spots or dishes yet
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {wishlistItems.map((item) => (
                <WishlistItemCard
                  key={item.id}
                  item={item}
                  isOwner={isSelf}
                  currentUserId={userId}
                  viewerSavedKeyMap={viewerSavedKeyMap}
                  redirectPath={`/u/${profile.username}?tab=wishlist`}
                />
              ))}
            </div>
          )}
        </section>
      ) : activeTab === "lists" ? (
        <section className="space-y-4">
          {isSelf && (
            <div className="flex justify-end">
              <Link
                href="/lists/new"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-accent px-4 text-xs font-medium text-accent-fg transition-colors hover:bg-accent-hover sm:min-h-9"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                New list
              </Link>
            </div>
          )}

          {userLists.length === 0 ? (
            <div className="rounded-2xl border border-border bg-surface px-6 py-12 text-center">
              <ListOrdered
                className="mx-auto mb-3 h-5 w-5 text-muted"
                aria-hidden="true"
              />
              <p className="text-sm font-medium text-foreground">
                No ranked lists yet
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {userLists.map((list) => (
                <Link
                  key={list.id}
                  href={`/u/${profile.username}/list/${list.slug}`}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-border bg-surface p-5 transition-colors hover:border-border-strong"
                >
                  <div className="space-y-1">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-accent-soft-fg">
                      Ranked list
                    </p>
                    <h3 className="break-words text-base font-semibold text-foreground">
                      {list.title}
                    </h3>
                  </div>
                  <p className="text-xs text-muted">
                    {list.itemCount}{" "}
                    {list.itemCount === 1 ? "dish ranked" : "dishes ranked"}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </section>
      ) : peopleList.length === 0 ? (
        <section className="rounded-2xl border border-border bg-surface px-6 py-12 text-center">
          <Users
            className="mx-auto mb-3 h-5 w-5 text-muted"
            aria-hidden="true"
          />
          <p className="text-sm font-medium text-foreground">
            {activeTab === "friends"
              ? "No mutual friends yet"
              : activeTab === "followers"
                ? "No followers yet"
                : "Not following anyone yet"}
          </p>
        </section>
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-surface">
          {peopleList.map((person) => (
            <PersonListRow
              key={person.id}
              person={person}
              currentUserId={userId}
              viewerFollowingSet={viewerFollowingSet}
              isMutualFriend={
                activeTab === "friends" ||
                (activeTab === "followers"
                  ? followingSet.has(person.id)
                  : followerSet.has(person.id))
              }
            />
          ))}
        </ul>
      )}
    </div>
  );
}

function ProfileSkeleton() {
  return (
    <div className="space-y-6" aria-label="Loading profile" aria-busy="true">
      <div className="h-44 rounded-2xl border border-border bg-surface p-6" />
      <div className="h-40 rounded-2xl border border-border bg-surface p-6" />
    </div>
  );
}

export default function ProfilePage({ params, searchParams }: ProfilePageProps) {
  return (
    <Suspense fallback={<ProfileSkeleton />}>
      <ProfileContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}
