import { Bookmark, Search } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { HorizontalPillRail } from "@/components/horizontal-pill-rail";
import {
  WishlistItemCard,
  type WishlistDisplayItem,
} from "@/components/wishlist-item-card";
import { getAuthSession } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Want to Try",
  description: "Your saved dishes and spots to try next on Slateline.",
};

type WishlistPageProps = {
  searchParams: Promise<{
    city?: string | string[];
    type?: string | string[];
  }>;
};

function buildWishlistHref(city: string, type: string) {
  const params = new URLSearchParams();
  if (city !== "All") params.set("city", city);
  if (type !== "all") params.set("type", type);
  const qs = params.toString();
  return qs ? `/wishlist?${qs}` : "/wishlist";
}

async function WishlistContent({ searchParams }: WishlistPageProps) {
  const { userId } = await getAuthSession();
  if (!userId) {
    redirect("/login?next=%2Fwishlist");
  }

  const resolved = await searchParams;
  const rawCity = Array.isArray(resolved.city) ? resolved.city[0] : resolved.city;
  const rawType = Array.isArray(resolved.type) ? resolved.type[0] : resolved.type;
  const activeCity = rawCity?.trim() || "All";
  const activeType =
    rawType === "dishes" || rawType === "spots" ? rawType : "all";

  const supabase = await createClient();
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
      created_at,
      places (
        id,
        name,
        area,
        city
      )
    `
    )
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(100);

  const allItems: WishlistDisplayItem[] = (data ?? []).map((row) => {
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

  const citySet = new Set<string>();
  for (const item of allItems) {
    if (item.place?.city) citySet.add(item.place.city);
  }
  const cities = ["All", ...Array.from(citySet).sort((a, b) => a.localeCompare(b))];

  const filtered = allItems.filter((item) => {
    if (
      activeCity !== "All" &&
      item.place?.city?.toLowerCase() !== activeCity.toLowerCase()
    ) {
      return false;
    }
    if (activeType === "dishes" && !item.dish_name) return false;
    if (activeType === "spots" && item.dish_name) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="group"
          aria-label="Filter wishlist by type"
          className="inline-flex w-fit items-center rounded-full border border-border bg-surface-muted p-0.5"
        >
          {(
            [
              { id: "all", label: "All" },
              { id: "dishes", label: "Dishes" },
              { id: "spots", label: "Spots" },
            ] as const
          ).map((opt) => (
            <Link
              key={opt.id}
              href={buildWishlistHref(activeCity, opt.id)}
              aria-current={activeType === opt.id ? "true" : undefined}
              className={`inline-flex min-h-11 items-center rounded-full px-4 text-xs font-medium whitespace-nowrap transition-colors sm:min-h-8 sm:px-3.5 ${
                activeType === opt.id
                  ? "bg-surface text-foreground ring-1 ring-border"
                  : "text-muted hover:text-foreground"
              }`}
            >
              {opt.label}
            </Link>
          ))}
        </div>

        {cities.length > 1 && (
          <HorizontalPillRail
            as="nav"
            ariaLabel="Filter wishlist by city"
            fadeSurface="background"
            innerClassName="gap-1.5"
          >
            {cities.map((city) => {
              const isActive = activeCity.toLowerCase() === city.toLowerCase();
              return (
                <Link
                  key={city}
                  href={buildWishlistHref(city, activeType)}
                  aria-current={isActive ? "true" : undefined}
                  className={`inline-flex min-h-11 shrink-0 items-center rounded-full border px-3 text-xs font-medium whitespace-nowrap transition-colors sm:min-h-8 ${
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
        )}
      </div>

      {filtered.length === 0 ? (
        <section className="rounded-2xl border border-border bg-surface px-6 py-14 text-center">
          <Bookmark
            className="mx-auto mb-3 h-5 w-5 text-accent"
            aria-hidden="true"
          />
          <h2 className="text-lg font-semibold tracking-tight text-foreground">
            {allItems.length === 0
              ? "Your Want to Try list is empty"
              : "No saved items match these filters"}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted">
            Bookmark any spot or menu item across Slateline to keep track of
            what you want to eat next.
          </p>
          <Link
            href="/explore"
            className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-accent px-5 text-sm font-medium text-accent-fg hover:bg-accent-hover sm:min-h-9"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
            Explore spots &amp; menus
          </Link>
        </section>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {filtered.map((item) => (
            <WishlistItemCard
              key={item.id}
              item={item}
              isOwner
              currentUserId={userId}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function WishlistPage({ searchParams }: WishlistPageProps) {
  return (
    <div className="space-y-8">
      <header className="space-y-1.5 border-b border-border pb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Want to Try
        </h1>
        <p className="max-w-xl text-sm leading-relaxed text-muted sm:text-base">
          Your personal queue of dishes and local spots to visit next.
        </p>
      </header>

      <Suspense
        fallback={
          <div className="h-64 rounded-2xl border border-border bg-surface" />
        }
      >
        <WishlistContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
