"use client";

import { Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { HorizontalPillRail } from "@/components/horizontal-pill-rail";

export type ExploreTab = "all" | "dishes" | "spots" | "people";

type ExploreSearchBarProps = {
  initialQuery: string;
  activeTab: ExploreTab;
  activeCity: string;
};

const TABS: { value: ExploreTab; label: string }[] = [
  { value: "all", label: "All" },
  { value: "dishes", label: "Dishes" },
  { value: "spots", label: "Spots" },
  { value: "people", label: "People" },
];

export function ExploreSearchBar({
  initialQuery,
  activeTab,
  activeCity,
}: ExploreSearchBarProps) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);

  function navigate(nextQuery: string, nextTab: ExploreTab) {
    const params = new URLSearchParams();
    const trimmed = nextQuery.trim();
    if (trimmed) params.set("q", trimmed);
    if (nextTab !== "all") params.set("tab", nextTab);
    if (activeCity !== "All") params.set("city", activeCity);
    const qs = params.toString();
    router.push(qs ? `/explore?${qs}` : "/explore");
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    navigate(query, activeTab);
  }

  function handleClear() {
    setQuery("");
    navigate("", activeTab);
  }

  return (
    <div className="space-y-4">
      <form
        onSubmit={handleSubmit}
        role="search"
        aria-label="Search dishes, spots, and people"
        className="flex gap-2"
      >
        <div className="flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-xl border border-border-strong bg-surface px-3.5 focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/20">
          <Search
            className="h-4 w-4 shrink-0 text-muted"
            aria-hidden="true"
          />
          <input
            id="explore-search"
            name="q"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search biryani, bun maska, MTR, @handle..."
            aria-label="Search Slateline"
            className="min-h-11 w-full bg-transparent text-sm text-foreground placeholder:text-muted focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={handleClear}
              aria-label="Clear search query"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:text-foreground sm:h-7 sm:w-7"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <button
          type="submit"
          className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl bg-accent px-4 text-sm font-medium text-accent-fg transition-colors hover:bg-accent-hover sm:px-5"
        >
          Search
        </button>
      </form>

      <HorizontalPillRail
        ariaLabel="Explore categories"
        fadeSurface="background"
      >
        <div role="tablist" aria-label="Explore categories" className="flex items-center gap-2">
          {TABS.map(({ value, label }) => {
            const isActive = activeTab === value;
            return (
              <button
                key={value}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => navigate(query, value)}
                className={`inline-flex min-h-11 shrink-0 items-center rounded-full border px-4 text-xs font-medium whitespace-nowrap transition-colors sm:min-h-8 sm:px-3.5 ${
                  isActive
                    ? "border-accent/40 bg-accent-soft text-accent-soft-fg"
                    : "border-border bg-surface text-muted hover:border-border-strong hover:text-foreground"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </HorizontalPillRail>
    </div>
  );
}
