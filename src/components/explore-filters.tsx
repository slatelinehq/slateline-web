"use client";

import { SlidersHorizontal, X } from "lucide-react";
import { useRouter } from "next/navigation";

export const CUISINE_FILTER_OPTIONS = [
  { value: "", label: "All cuisines" },
  { value: "biryani", label: "Biryani" },
  { value: "south indian", label: "South Indian" },
  { value: "andhra", label: "Andhra & Coastal" },
  { value: "bbq", label: "BBQ & Grill" },
  { value: "north indian", label: "North Indian" },
  { value: "cafe", label: "Cafe & Chai" },
  { value: "bakery", label: "Bakery & Desserts" },
  { value: "street", label: "Street Food" },
  { value: "chinese", label: "Chinese & Asian" },
  { value: "continental", label: "Continental" },
] as const;

export const DIET_OPTIONS = [
  { value: "", label: "All" },
  { value: "veg", label: "Veg only" },
  { value: "nonveg", label: "Non-Veg" },
] as const;

export const PRICE_OPTIONS = [
  { value: "", label: "Any price" },
  { value: "under150", label: "Under ₹150" },
  { value: "150to400", label: "₹150–₹400" },
  { value: "400plus", label: "₹400+" },
] as const;

export const SORT_OPTIONS = [
  { value: "popular", label: "Popular / Most logged" },
  { value: "rating", label: "Top rated" },
  { value: "name", label: "Name A–Z" },
  { value: "recent", label: "Recently added" },
] as const;

export type ExploreFilterState = {
  q: string;
  tab: string;
  city: string;
  cuisine: string;
  diet: string;
  price: string;
  hasMenu: boolean;
  loggedOnly: boolean;
  sort: string;
};

export function ExploreFilters({ state }: { state: ExploreFilterState }) {
  const router = useRouter();

  function update(patch: Partial<ExploreFilterState>) {
    const next = { ...state, ...patch };
    const params = new URLSearchParams();
    if (next.q.trim()) params.set("q", next.q.trim());
    if (next.tab && next.tab !== "all") params.set("tab", next.tab);
    if (next.city && next.city !== "All") params.set("city", next.city);
    if (next.cuisine) params.set("cuisine", next.cuisine);
    if (next.diet) params.set("diet", next.diet);
    if (next.price) params.set("price", next.price);
    if (next.hasMenu) params.set("hasMenu", "1");
    if (next.loggedOnly) params.set("logged", "1");
    if (next.sort && next.sort !== "popular") params.set("sort", next.sort);
    const qs = params.toString();
    router.push(qs ? `/explore?${qs}` : "/explore", { scroll: false });
  }

  const activeCount = [
    state.cuisine,
    state.diet,
    state.price,
    state.hasMenu ? "1" : "",
    state.loggedOnly ? "1" : "",
    state.sort && state.sort !== "popular" ? state.sort : "",
  ].filter(Boolean).length;

  return (
    <div className="space-y-2.5 rounded-2xl border border-border bg-surface p-3.5 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted">
          <SlidersHorizontal className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
          Filters
          {activeCount > 0 && (
            <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[10px] font-semibold text-accent-soft-fg">
              {activeCount}
            </span>
          )}
        </span>

        {activeCount > 0 && (
          <button
            type="button"
            onClick={() =>
              update({
                cuisine: "",
                diet: "",
                price: "",
                hasMenu: false,
                loggedOnly: false,
                sort: "popular",
              })
            }
            className="btn-tactile inline-flex min-h-11 cursor-pointer items-center gap-1 rounded-full border border-border bg-background px-3 text-xs font-medium text-muted hover:border-border-strong hover:text-foreground sm:min-h-7"
          >
            <X className="h-3 w-3" aria-hidden="true" />
            Clear filters
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
        <select
          aria-label="Filter by cuisine"
          value={state.cuisine}
          onChange={(e) => update({ cuisine: e.target.value })}
          className="min-h-11 rounded-xl border border-border-strong bg-background px-3 text-xs font-medium text-foreground focus:border-accent focus:outline-none sm:min-h-9"
        >
          {CUISINE_FILTER_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by dietary preference"
          value={state.diet}
          onChange={(e) => update({ diet: e.target.value })}
          className="min-h-11 rounded-xl border border-border-strong bg-background px-3 text-xs font-medium text-foreground focus:border-accent focus:outline-none sm:min-h-9"
        >
          {DIET_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by price range"
          value={state.price}
          onChange={(e) => update({ price: e.target.value })}
          className="min-h-11 rounded-xl border border-border-strong bg-background px-3 text-xs font-medium text-foreground focus:border-accent focus:outline-none sm:min-h-9"
        >
          {PRICE_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        <select
          aria-label="Sort results"
          value={state.sort}
          onChange={(e) => update({ sort: e.target.value })}
          className="min-h-11 rounded-xl border border-border-strong bg-background px-3 text-xs font-medium text-foreground focus:border-accent focus:outline-none sm:min-h-9"
        >
          {SORT_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        <button
          type="button"
          aria-pressed={state.hasMenu}
          onClick={() => update({ hasMenu: !state.hasMenu })}
          className={`btn-tactile inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl border px-3 text-xs font-medium whitespace-nowrap sm:min-h-9 ${
            state.hasMenu
              ? "border-accent/40 bg-accent-soft text-accent-soft-fg"
              : "border-border bg-background text-muted hover:border-border-strong hover:text-foreground"
          }`}
        >
          With full menu
        </button>

        <button
          type="button"
          aria-pressed={state.loggedOnly}
          onClick={() => update({ loggedOnly: !state.loggedOnly })}
          className={`btn-tactile inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl border px-3 text-xs font-medium whitespace-nowrap sm:min-h-9 ${
            state.loggedOnly
              ? "border-accent/40 bg-accent-soft text-accent-soft-fg"
              : "border-border bg-background text-muted hover:border-border-strong hover:text-foreground"
          }`}
        >
          Logged only
        </button>
      </div>
    </div>
  );
}
