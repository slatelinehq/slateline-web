"use client";

import {
  Calendar,
  CalendarPlus,
  ChevronDown,
  ChevronUp,
  MapPin,
  Pencil,
  Plus,
  RotateCcw,
  Utensils,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { DeleteEntryButton } from "@/components/delete-entry-button";
import type { FoodFeedItem } from "@/components/entry-card";
import { StarDisplay } from "@/components/star-display";
import { formatInr } from "@/lib/validators";

const MONTH_OPTIONS = [
  { value: "01", label: "Jan" },
  { value: "02", label: "Feb" },
  { value: "03", label: "Mar" },
  { value: "04", label: "Apr" },
  { value: "05", label: "May" },
  { value: "06", label: "Jun" },
  { value: "07", label: "Jul" },
  { value: "08", label: "Aug" },
  { value: "09", label: "Sep" },
  { value: "10", label: "Oct" },
  { value: "11", label: "Nov" },
  { value: "12", label: "Dec" },
] as const;

const RATING_OPTIONS = [
  { value: "", label: "All ratings" },
  { value: "4.5", label: "4.5★+" },
  { value: "4.0", label: "4.0★+" },
  { value: "3.0", label: "3.0★+" },
] as const;

type FoodDiaryViewProps = {
  entries: FoodFeedItem[];
  isOwner: boolean;
  basePath: string;
  initialYear?: string;
  initialMonth?: string;
  initialMinRating?: string;
};

function formatMonthHeading(isoMonth: string): string {
  const parsed = new Date(`${isoMonth}-01T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoMonth.toUpperCase();
  return new Intl.DateTimeFormat("en-IN", {
    month: "short",
    year: "numeric",
  })
    .format(parsed)
    .toUpperCase();
}

function getDayAndWeekday(isoDate: string): { day: string; weekday: string } {
  const parsed = new Date(`${isoDate}T00:00:00`);
  const day = isoDate.split("-")[2] ?? "";
  if (Number.isNaN(parsed.getTime())) {
    return { day, weekday: "" };
  }
  const weekday = new Intl.DateTimeFormat("en-IN", {
    weekday: "short",
  }).format(parsed);
  return { day, weekday };
}

function buildDiaryUrl(
  basePath: string,
  year: string,
  month: string,
  minRating: string
): string {
  const [pathOnly, existingQuery] = basePath.split("?");
  const params = new URLSearchParams(existingQuery ?? "");
  if (year) params.set("year", year);
  else params.delete("year");
  if (month) params.set("month", month);
  else params.delete("month");
  if (minRating) params.set("minRating", minRating);
  else params.delete("minRating");
  const qs = params.toString();
  return qs ? `${pathOnly}?${qs}` : pathOnly;
}

export function FoodDiaryView({
  entries,
  isOwner,
  basePath,
  initialYear = "",
  initialMonth = "",
  initialMinRating = "",
}: FoodDiaryViewProps) {
  const router = useRouter();
  const [expandedReviews, setExpandedReviews] = useState<Set<string>>(
    () => new Set()
  );

  // Detect repeat visits ("Re-ate"): an entry is a repeat if there is an earlier entry
  // for the same place_id + normalized dish_name (by logged_date, then created_at)
  const repeatEntryIds = useMemo(() => {
    const chrono = [...entries].sort((a, b) => {
      const dateDiff = a.logged_date.localeCompare(b.logged_date);
      if (dateDiff !== 0) return dateDiff;
      return a.created_at.localeCompare(b.created_at);
    });
    const seen = new Set<string>();
    const repeats = new Set<string>();

    for (const entry of chrono) {
      const placeId = entry.food?.place?.id;
      const dish = entry.food?.dish_name?.trim().toLowerCase();
      if (!placeId || !dish) continue;
      const key = `${placeId}::${dish}`;
      if (seen.has(key)) {
        repeats.add(entry.id);
      } else {
        seen.add(key);
      }
    }
    return repeats;
  }, [entries]);

  // Summary stats across ALL entries for this user
  const stats = useMemo(() => {
    const currentYear = String(new Date().getFullYear());
    let thisYearCount = 0;
    const uniqueSpots = new Set<string>();
    const uniqueCities = new Set<string>();
    const yearsSet = new Set<string>();

    for (const entry of entries) {
      const yr = entry.logged_date.slice(0, 4);
      if (/^\d{4}$/.test(yr)) {
        yearsSet.add(yr);
        if (yr === currentYear) thisYearCount += 1;
      }
      if (entry.food?.place?.id) uniqueSpots.add(entry.food.place.id);
      if (entry.food?.place?.city) {
        uniqueCities.add(entry.food.place.city.trim().toLowerCase());
      }
    }

    return {
      totalMeals: entries.length,
      thisYearCount,
      uniqueSpots: uniqueSpots.size,
      cities: uniqueCities.size,
      years: Array.from(yearsSet).sort((a, b) => b.localeCompare(a)),
    };
  }, [entries]);

  const minRatingNum = initialMinRating ? Number(initialMinRating) : 0;

  const filteredEntries = useMemo(() => {
    return entries.filter((entry) => {
      if (initialYear && !entry.logged_date.startsWith(`${initialYear}-`)) {
        return false;
      }
      if (initialMonth && entry.logged_date.slice(5, 7) !== initialMonth) {
        return false;
      }
      if (minRatingNum > 0) {
        if (entry.rating === null || Number(entry.rating) < minRatingNum) {
          return false;
        }
      }
      return true;
    });
  }, [entries, initialYear, initialMonth, minRatingNum]);

  const groupedByMonth = useMemo(() => {
    const map = new Map<
      string,
      { label: string; entries: FoodFeedItem[] }
    >();
    for (const entry of filteredEntries) {
      const monthKey = entry.logged_date.slice(0, 7);
      const group = map.get(monthKey) ?? {
        label: formatMonthHeading(monthKey),
        entries: [],
      };
      group.entries.push(entry);
      map.set(monthKey, group);
    }
    return Array.from(map.entries());
  }, [filteredEntries]);

  function toggleReview(entryId: string) {
    setExpandedReviews((prev) => {
      const next = new Set(prev);
      if (next.has(entryId)) next.delete(entryId);
      else next.add(entryId);
      return next;
    });
  }

  function applyFilters(next: {
    year?: string;
    month?: string;
    minRating?: string;
  }) {
    const yr = next.year !== undefined ? next.year : initialYear;
    const mo = next.month !== undefined ? next.month : initialMonth;
    const mr =
      next.minRating !== undefined ? next.minRating : initialMinRating;
    router.push(buildDiaryUrl(basePath, yr, mo, mr), { scroll: false });
  }

  const hasActiveFilters = Boolean(
    initialYear || initialMonth || initialMinRating
  );

  return (
    <div className="space-y-6">
      {/* 4-stat summary strip */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
        <div className="rounded-xl border border-border bg-surface px-4 py-3">
          <p className="text-xl font-semibold leading-tight text-foreground">
            {stats.totalMeals}
          </p>
          <p className="text-xs text-muted">Total meals</p>
        </div>
        <div className="rounded-xl border border-border bg-surface px-4 py-3">
          <p className="text-xl font-semibold leading-tight text-foreground">
            {stats.thisYearCount}
          </p>
          <p className="text-xs text-muted">This year</p>
        </div>
        <div className="rounded-xl border border-border bg-surface px-4 py-3">
          <p className="text-xl font-semibold leading-tight text-foreground">
            {stats.uniqueSpots}
          </p>
          <p className="text-xs text-muted">Unique spots</p>
        </div>
        <div className="rounded-xl border border-border bg-surface px-4 py-3">
          <p className="text-xl font-semibold leading-tight text-foreground">
            {stats.cities}
          </p>
          <p className="text-xs text-muted">Cities</p>
        </div>
      </div>

      {/* Filters + owner CTAs */}
      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
          <select
            aria-label="Filter diary by year"
            value={initialYear}
            onChange={(e) => applyFilters({ year: e.target.value })}
            className="min-h-11 rounded-xl border border-border-strong bg-background px-3 text-xs font-medium text-foreground focus:border-accent focus:outline-none sm:min-h-9"
          >
            <option value="">All years</option>
            {stats.years.map((yr) => (
              <option key={yr} value={yr}>
                {yr}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter diary by month"
            value={initialMonth}
            onChange={(e) => applyFilters({ month: e.target.value })}
            className="min-h-11 rounded-xl border border-border-strong bg-background px-3 text-xs font-medium text-foreground focus:border-accent focus:outline-none sm:min-h-9"
          >
            <option value="">All months</option>
            {MONTH_OPTIONS.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter diary by minimum rating"
            value={initialMinRating}
            onChange={(e) => applyFilters({ minRating: e.target.value })}
            className="col-span-2 min-h-11 rounded-xl border border-border-strong bg-background px-3 text-xs font-medium text-foreground focus:border-accent focus:outline-none sm:col-span-1 sm:min-h-9"
          >
            {RATING_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={() =>
                applyFilters({ year: "", month: "", minRating: "" })
              }
              className="col-span-2 inline-flex min-h-11 items-center justify-center rounded-xl border border-border bg-surface-muted px-3 text-xs font-medium text-muted transition-colors hover:text-foreground sm:col-span-1 sm:min-h-9"
            >
              Clear filters
            </button>
          )}
        </div>

        {isOwner && (
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/log?when=past"
              className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-full border border-border bg-background px-4 text-xs font-medium whitespace-nowrap text-foreground transition-colors hover:border-border-strong sm:min-h-9 sm:flex-none"
            >
              <CalendarPlus className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
              Log past meal
            </Link>
            <Link
              href="/log"
              className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-full bg-accent px-4 text-xs font-medium whitespace-nowrap text-accent-fg transition-colors hover:bg-accent-hover sm:min-h-9 sm:flex-none"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Log today
            </Link>
          </div>
        )}
      </div>

      {/* Grouped Month & Year Timeline */}
      {groupedByMonth.length === 0 ? (
        <div className="rounded-2xl border border-border bg-surface px-6 py-12 text-center">
          <Calendar
            className="mx-auto mb-3 h-5 w-5 text-muted"
            aria-hidden="true"
          />
          <p className="text-sm font-medium text-foreground">
            {hasActiveFilters
              ? "No meals match these filters"
              : "No diary entries yet"}
          </p>
          <p className="mt-1 text-xs text-muted">
            {hasActiveFilters
              ? "Try choosing a different year, month, or rating threshold."
              : isOwner
                ? "Log what you ate today or backfill a memorable meal from the past."
                : "Meals logged to this diary will appear here in chronological order."}
          </p>
          {isOwner && !hasActiveFilters && (
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              <Link
                href="/log"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-accent px-5 text-xs font-medium text-accent-fg hover:bg-accent-hover sm:min-h-9"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Log your first meal
              </Link>
              <Link
                href="/log?when=past"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-border bg-background px-4 text-xs font-medium text-foreground hover:border-border-strong sm:min-h-9"
              >
                <CalendarPlus className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                Log past meal
              </Link>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {groupedByMonth.map(([monthKey, group]) => (
            <section
              key={monthKey}
              className="overflow-hidden rounded-2xl border border-border bg-surface"
            >
              <div className="flex items-center justify-between border-b border-border bg-surface-muted px-4 py-2.5 sm:px-5">
                <h2 className="text-xs font-semibold tracking-wider text-foreground">
                  {group.label} ·{" "}
                  <span className="font-normal text-muted">
                    {group.entries.length}{" "}
                    {group.entries.length === 1 ? "meal" : "meals"}
                  </span>
                </h2>
              </div>

              <ul className="divide-y divide-border">
                {group.entries.map((entry) => {
                  const { day, weekday } = getDayAndWeekday(entry.logged_date);
                  const dishName = entry.food?.dish_name ?? "Untitled dish";
                  const place = entry.food?.place;
                  const isRepeat = repeatEntryIds.has(entry.id);
                  const hasReview = Boolean(
                    entry.review && entry.review.trim().length > 0
                  );
                  const isExpanded = expandedReviews.has(entry.id);

                  return (
                    <li
                      key={entry.id}
                      className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:gap-4 sm:px-5"
                    >
                      <div className="flex min-w-0 flex-1 items-start gap-3 sm:items-center">
                        {/* Day badge */}
                        <div className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-xl border border-border bg-background leading-none">
                          <span className="font-mono text-sm font-semibold text-foreground">
                            {day}
                          </span>
                          {weekday && (
                            <span className="mt-0.5 text-[10px] font-medium uppercase text-muted">
                              {weekday}
                            </span>
                          )}
                        </div>

                        {/* 40x40 thumbnail or typographic tile */}
                        <div className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-surface-muted">
                          {entry.food?.photo_url ? (
                            <Image
                              src={entry.food.photo_url}
                              alt={dishName}
                              fill
                              sizes="40px"
                              className="object-cover"
                            />
                          ) : (
                            <Utensils
                              className="h-4 w-4 text-muted"
                              aria-hidden="true"
                            />
                          )}
                        </div>

                        {/* Dish & spot details */}
                        <div className="min-w-0 flex-1 space-y-0.5">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="break-words text-sm font-semibold text-foreground">
                              {dishName}
                            </span>
                            {isRepeat && (
                              <span
                                title="Re-ate — you logged this dish at this spot before"
                                className="inline-flex shrink-0 items-center gap-1 rounded-full border border-accent/30 bg-accent-soft px-2 py-0.5 text-[10px] font-semibold text-accent-soft-fg"
                              >
                                <RotateCcw
                                  className="h-2.5 w-2.5"
                                  aria-hidden="true"
                                />
                                Re-ate
                              </span>
                            )}
                          </div>

                          {place && (
                            <Link
                              href={`/spot/${place.id}`}
                              className="inline-flex max-w-full flex-wrap items-center gap-1 text-xs text-muted transition-colors hover:text-accent"
                            >
                              <MapPin
                                className="h-3 w-3 shrink-0"
                                aria-hidden="true"
                              />
                              <span className="break-words font-medium text-foreground/85 underline-offset-2 hover:underline">
                                {place.name}
                              </span>
                              <span>· {place.city}</span>
                            </Link>
                          )}

                          {hasReview && isExpanded && (
                            <p className="mt-1.5 break-words rounded-lg border border-border bg-background px-3 py-2 text-xs leading-relaxed text-foreground/90">
                              {entry.review}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Rating, price, review toggle & owner actions */}
                      <div className="flex flex-wrap items-center justify-between gap-2 pl-14 sm:shrink-0 sm:justify-end sm:pl-0">
                        <div className="flex flex-wrap items-center gap-2">
                          {entry.rating !== null && (
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-muted px-2.5 py-1 text-xs font-semibold text-foreground">
                              <StarDisplay
                                rating={Number(entry.rating)}
                                size="sm"
                                idPrefix={`diary-row-${entry.id}`}
                              />
                              <span>{Number(entry.rating).toFixed(1)}</span>
                            </span>
                          )}
                          {entry.food?.price_inr !== null &&
                            entry.food?.price_inr !== undefined && (
                              <span className="text-xs font-medium text-foreground/85">
                                {formatInr(entry.food.price_inr)}
                              </span>
                            )}
                        </div>

                        <div className="flex items-center gap-1">
                          {hasReview && (
                            <button
                              type="button"
                              onClick={() => toggleReview(entry.id)}
                              aria-expanded={isExpanded}
                              aria-label={
                                isExpanded ? "Hide review note" : "Read review note"
                              }
                              className="inline-flex min-h-11 items-center gap-1 rounded-full border border-border bg-background px-2.5 text-xs font-medium text-muted transition-colors hover:border-border-strong hover:text-foreground sm:min-h-7"
                            >
                              <span>{isExpanded ? "Hide" : "Note"}</span>
                              {isExpanded ? (
                                <ChevronUp className="h-3 w-3" aria-hidden="true" />
                              ) : (
                                <ChevronDown className="h-3 w-3" aria-hidden="true" />
                              )}
                            </button>
                          )}

                          {isOwner && (
                            <>
                              <Link
                                href={`/log?edit=${entry.id}`}
                                aria-label={`Edit ${dishName}`}
                                className="inline-flex min-h-11 items-center gap-1 rounded-full border border-transparent px-2.5 text-xs font-medium text-muted transition-colors hover:border-border hover:bg-surface-muted hover:text-foreground sm:min-h-7 sm:px-2"
                              >
                                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Edit</span>
                              </Link>
                              <DeleteEntryButton
                                entryId={entry.id}
                                userId={entry.user_id}
                                photoUrl={entry.food?.photo_url ?? null}
                              />
                            </>
                          )}
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
