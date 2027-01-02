"use client";

import { Plus, Search, Sparkles, X } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { HorizontalPillRail } from "@/components/horizontal-pill-rail";
import { VegIndicator } from "@/components/veg-indicator";
import { WishlistButton } from "@/components/wishlist-button";
import { getSuggestedMenuForCuisine } from "@/lib/cuisine-menus";
import { formatInr } from "@/lib/validators";

export type SpotMenuDisplayItem = {
  id: string;
  name: string;
  category: string;
  price_inr: number | null;
  is_veg: boolean | null;
  is_signature: boolean;
  avgRating: number | null;
  logCount: number;
  wishlistId?: string | null;
};

type SpotMenuBrowserProps = {
  placeId: string;
  placeName?: string;
  cuisine?: string | null;
  items: SpotMenuDisplayItem[];
  currentUserId?: string | null;
  userDietPreference?: string | null;
};

export function SpotMenuBrowser({
  placeId,
  placeName = "",
  cuisine = null,
  items,
  currentUserId = null,
  userDietPreference = "all",
}: SpotMenuBrowserProps) {
  const isUserVeg = userDietPreference === "veg";
  const [search, setSearch] = useState("");
  const [vegOnly, setVegOnly] = useState(isUserVeg);
  const [activeCategory, setActiveCategory] = useState("All");

  const categories = useMemo(() => {
    const hasSignature = items.some((item) => item.is_signature);
    const catSet = new Set<string>();
    for (const item of items) {
      catSet.add(item.category || "Popular");
    }
    const sorted = Array.from(catSet).sort((a, b) => a.localeCompare(b));
    return hasSignature ? ["All", "Signature", ...sorted] : ["All", ...sorted];
  }, [items]);

  const filteredItems = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return items.filter((item) => {
      if (vegOnly && item.is_veg !== true) return false;
      if (activeCategory === "Signature" && !item.is_signature) return false;
      if (
        activeCategory !== "All" &&
        activeCategory !== "Signature" &&
        (item.category || "Popular") !== activeCategory
      ) {
        return false;
      }
      if (
        needle &&
        !item.name.toLowerCase().includes(needle) &&
        !(item.category || "").toLowerCase().includes(needle)
      ) {
        return false;
      }
      return true;
    });
  }, [items, search, vegOnly, activeCategory]);

  const grouped = useMemo(() => {
    const map = new Map<string, SpotMenuDisplayItem[]>();
    for (const item of filteredItems) {
      const cat = item.category || "Popular";
      const list = map.get(cat) ?? [];
      list.push(item);
      map.set(cat, list);
    }
    return Array.from(map.entries()).sort((a, b) => {
      const aHasSig = a[1].some((i) => i.is_signature);
      const bHasSig = b[1].some((i) => i.is_signature);
      if (aHasSig !== bHasSig) return aHasSig ? -1 : 1;
      return a[0].localeCompare(b[0]);
    });
  }, [filteredItems]);

  // Empty community menu → show cuisine-based starter quick-pick dishes
  if (items.length === 0) {
    const suggested = getSuggestedMenuForCuisine(cuisine, placeName);
    const orderedSuggested = [...suggested.items].sort((a, b) => {
      if (userDietPreference === "veg") {
        const aVeg = a.is_veg === true ? 0 : 1;
        const bVeg = b.is_veg === true ? 0 : 1;
        return aVeg - bVeg;
      }
      if (userDietPreference === "non_veg") {
        const aNon = a.is_veg === false ? 0 : 1;
        const bNon = b.is_veg === false ? 0 : 1;
        return aNon - bNon;
      }
      return 0;
    });
    const visibleSuggested =
      vegOnly && orderedSuggested.some((i) => i.is_veg === true)
        ? orderedSuggested.filter((i) => i.is_veg === true)
        : orderedSuggested;
    return (
      <div className="space-y-3 overflow-hidden rounded-2xl border border-border bg-surface">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface-muted px-4 py-3 sm:px-5">
          <div className="space-y-0.5">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground">
              <Sparkles className="h-3.5 w-3.5 text-saffron" aria-hidden="true" />
              Suggested dishes for {suggested.label}
            </p>
            <p className="text-[11px] text-muted">
              Community menu not added yet — tap Log to record a dish &amp; start
              building the real menu.
            </p>
          </div>
          {isUserVeg && (
            <button
              type="button"
              onClick={() => setVegOnly((p) => !p)}
              className="inline-flex min-h-11 items-center gap-1 rounded-full border border-herb bg-herb-soft px-3 text-[11px] font-medium text-herb-soft-fg sm:min-h-7"
            >
              {vegOnly ? "Showing Veg · Show all" : "Show Veg only"}
            </button>
          )}
        </div>

        <ul className="divide-y divide-border">
          {visibleSuggested.map((item) => {
            const logHref = `/log?spot=${placeId}&dish=${encodeURIComponent(
              item.name
            )}&price=${item.price_inr}`;
            return (
              <li
                key={`sug-${item.name}`}
                className="flex items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-surface-muted/70 sm:px-5"
              >
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <VegIndicator isVeg={item.is_veg} />
                    <span className="break-words text-sm font-medium text-foreground">
                      {item.name}
                    </span>
                    <span className="text-[11px] text-muted">
                      {item.category}
                    </span>
                  </div>
                  <p className="text-xs text-muted">
                    ~{formatInr(item.price_inr)} indicative
                  </p>
                </div>

                <Link
                  href={logHref}
                  aria-label={`Log suggested dish ${item.name}`}
                  className="inline-flex min-h-11 shrink-0 items-center justify-center gap-1 rounded-full border border-border bg-background px-3.5 text-xs font-medium text-foreground transition-colors hover:border-accent hover:text-accent sm:min-h-8"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  Log
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Search + Veg only toolbar */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <div className="flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-xl border border-border-strong bg-surface px-3.5 focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/20">
          <Search
            className="h-4 w-4 shrink-0 text-muted"
            aria-hidden="true"
          />
          <input
            id="spot-menu-search"
            name="menu_search"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search menu..."
            aria-label="Search menu items"
            className="min-h-11 w-full bg-transparent text-sm text-foreground placeholder:text-muted focus:outline-none"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Clear menu search"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-muted hover:text-foreground sm:h-7 sm:w-7"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => setVegOnly((prev) => !prev)}
          aria-pressed={vegOnly}
          className={`inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl border px-4 text-xs font-medium whitespace-nowrap transition-colors ${
            vegOnly
              ? "border-herb bg-herb-soft text-herb-soft-fg"
              : "border-border bg-surface text-foreground hover:border-border-strong"
          }`}
        >
          <VegIndicator isVeg />
          <span>Veg only</span>
        </button>
      </div>

      {/* Subtle diet-preference banner when Veg default is active */}
      {isUserVeg && vegOnly && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-herb/40 bg-herb-soft px-3.5 py-2 text-xs text-herb-soft-fg">
          <span className="inline-flex items-center gap-2 font-medium">
            <VegIndicator isVeg />
            Showing Veg items for your preference
          </span>
          <button
            type="button"
            onClick={() => setVegOnly(false)}
            className="font-semibold underline underline-offset-2"
          >
            Show all
          </button>
        </div>
      )}

      {/* Category pills */}
      <HorizontalPillRail
        ariaLabel="Filter menu by category"
        fadeSurface="background"
      >
        <div role="group" aria-label="Filter menu by category" className="flex items-center gap-1.5">
          {categories.map((cat) => {
            const isActive = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                aria-pressed={isActive}
                onClick={() => setActiveCategory(cat)}
                className={`btn-tactile inline-flex min-h-11 shrink-0 cursor-pointer items-center rounded-full border px-3.5 text-xs font-medium whitespace-nowrap sm:min-h-8 ${
                  isActive
                    ? "border-accent/40 bg-accent-soft text-accent-soft-fg"
                    : "border-border bg-surface text-muted hover:border-border-strong hover:text-foreground"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </HorizontalPillRail>

      {grouped.length === 0 ? (
        <div className="rounded-2xl border border-border bg-surface px-6 py-10 text-center text-sm text-muted">
          No menu items match your current filters.
        </div>
      ) : (
        <div className="space-y-4">
          {grouped.map(([category, catItems]) => (
            <div
              key={category}
              className="overflow-hidden rounded-2xl border border-border bg-surface"
            >
              <div className="flex items-center justify-between border-b border-border bg-surface-muted px-4 py-2.5 sm:px-5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
                  {category}
                </h3>
                <span className="text-[11px] text-muted">
                  {catItems.length}
                </span>
              </div>

              <ul className="divide-y divide-border">
                {catItems.map((item) => {
                  const logHref = `/log?spot=${placeId}&dish=${encodeURIComponent(
                    item.name
                  )}&price=${item.price_inr ?? ""}`;

                  return (
                    <li
                      key={item.id}
                      className="flex items-center justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-surface-muted/70 sm:px-5"
                    >
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <VegIndicator isVeg={item.is_veg} />
                          <span className="break-words text-sm font-medium text-foreground">
                            {item.name}
                          </span>
                          {item.is_signature && (
                            <span className="rounded-full border border-saffron/35 bg-saffron-soft px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-saffron-soft-fg">
                              Signature
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                          {item.price_inr !== null && (
                            <span className="font-medium text-foreground/90">
                              {formatInr(item.price_inr)}
                            </span>
                          )}
                          {item.avgRating !== null && (
                            <span className="inline-flex items-center gap-1 font-medium text-foreground">
                              {item.avgRating.toFixed(1)} ★
                              <span className="font-normal text-muted">
                                ({item.logCount}{" "}
                                {item.logCount === 1 ? "log" : "logs"})
                              </span>
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-1.5">
                        <WishlistButton
                          placeId={placeId}
                          dishName={item.name}
                          menuItemId={item.id}
                          priceInr={item.price_inr}
                          initialWishlistId={item.wishlistId ?? null}
                          currentUserId={currentUserId}
                          redirectPath={`/spot/${placeId}`}
                          variant="compact"
                        />
                        <Link
                          href={logHref}
                          aria-label={`Log ${item.name}`}
                          className="inline-flex min-h-11 shrink-0 items-center justify-center gap-1 rounded-full border border-border bg-background px-3.5 text-xs font-medium text-foreground transition-colors hover:border-accent hover:text-accent sm:min-h-8"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          Log
                        </Link>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
