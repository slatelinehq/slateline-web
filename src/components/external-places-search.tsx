"use client";

import { AlertCircle, Globe, Loader2, MapPin, Plus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { ExternalPlaceResult } from "@/lib/external-places";

type ExternalPlacesSearchProps = {
  query: string;
  city: string;
  currentUserId: string | null;
};

export function ExternalPlacesSearch({
  query,
  city,
  currentUserId,
}: ExternalPlacesSearchProps) {
  const router = useRouter();
  const [results, setResults] = useState<ExternalPlaceResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [source, setSource] = useState<string>("");
  const [importingOsmId, setImportingOsmId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const cityHint = city === "All" ? "" : city;

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) return;

    let cancelled = false;
    async function runSearch() {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams({ q: trimmed });
        if (cityHint) params.set("city", cityHint);
        const res = await fetch(
          `/api/places/search-external?${params.toString()}`
        );
        if (!res.ok) {
          if (!cancelled) {
            setResults([]);
            setSource("unavailable");
          }
          return;
        }
        const json = (await res.json()) as {
          results?: ExternalPlaceResult[];
          source?: string;
        };
        if (!cancelled) {
          setResults(json.results ?? []);
          setSource(json.source ?? "");
        }
      } catch {
        if (!cancelled) {
          setResults([]);
          setSource("unavailable");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    runSearch();
    return () => {
      cancelled = true;
    };
  }, [query, cityHint]);

  async function handleImport(item: ExternalPlaceResult) {
    setError(null);
    setImportingOsmId(item.osm_id);

    try {
      const res = await fetch("/api/places/import-external", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(item),
      });
      const json = (await res.json()) as {
        place?: { id: string };
        error?: string;
      };

      if (!res.ok || !json.place?.id) {
        setError(json.error || "Could not import this restaurant.");
        return;
      }

      router.refresh();
      router.push(`/spot/${json.place.id}`);
    } catch {
      setError("Network error while importing restaurant.");
    } finally {
      setImportingOsmId(null);
    }
  }

  if (query.trim().length < 2) return null;

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Globe className="h-4 w-4 text-accent" aria-hidden="true" />
          <h2 className="text-lg font-semibold tracking-tight text-foreground">
            More restaurants from OpenStreetMap
          </h2>
        </div>
        {!currentUserId && results.length > 0 && (
          <Link
            href={`/login?next=${encodeURIComponent(
              `/explore?q=${encodeURIComponent(query)}`
            )}`}
            className="text-xs font-medium text-accent underline underline-offset-2"
          >
            Sign in to import
          </Link>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-danger-border bg-danger-bg px-3.5 py-2.5 text-xs text-danger"
        >
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="flex items-center gap-2 rounded-2xl border border-border bg-surface px-4 py-6 text-xs text-muted">
          <Loader2 className="h-4 w-4 animate-spin text-accent" aria-hidden="true" />
          <span>Searching OpenStreetMap across India...</span>
        </div>
      ) : results.length === 0 ? (
        <div className="rounded-2xl border border-border bg-surface px-4 py-6 text-xs text-muted">
          {source === "unavailable"
            ? "Online restaurant lookup is temporarily unavailable. You can still add any spot manually from /log."
            : "No additional restaurants found on OpenStreetMap for this query."}
        </div>
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-surface">
          {results.map((item) => {
            const location = [item.area, item.city].filter(Boolean).join(", ");
            const isImporting = importingOsmId === item.osm_id;

            return (
              <li
                key={item.osm_id}
                className="flex flex-wrap items-center justify-between gap-3 p-4"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="break-words text-sm font-semibold text-foreground">
                    {item.name}
                  </p>
                  <p className="flex flex-wrap items-center gap-1 text-xs text-muted">
                    <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span className="break-words">{location}</span>
                    {item.cuisine && <span>· {item.cuisine}</span>}
                  </p>
                </div>

                {currentUserId ? (
                  <button
                    type="button"
                    disabled={Boolean(importingOsmId)}
                    onClick={() => handleImport(item)}
                    className="inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-full border border-border bg-background px-3.5 text-xs font-medium text-foreground transition-colors hover:border-accent hover:text-accent disabled:opacity-60 sm:min-h-8"
                  >
                    {isImporting ? (
                      <Loader2
                        className="h-3.5 w-3.5 animate-spin"
                        aria-hidden="true"
                      />
                    ) : (
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    {isImporting ? "Importing..." : "Add & view spot"}
                  </button>
                ) : (
                  <Link
                    href={`/login?next=${encodeURIComponent(
                      `/explore?q=${encodeURIComponent(query)}`
                    )}`}
                    className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-full border border-border bg-surface-muted px-3.5 text-xs font-medium text-muted transition-colors hover:text-foreground sm:min-h-8"
                  >
                    Sign in to add
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
