"use client";

import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  Check,
  Loader2,
  MapPin,
  Plus,
  X,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import { slugifyListTitle } from "@/lib/validators";

export type ListCandidateEntry = {
  id: string;
  dish_name: string;
  place_name: string;
  place_area: string | null;
  rating: number | null;
  logged_date: string;
};

type ListBuilderFormProps = {
  userId: string;
  username: string;
  entries: ListCandidateEntry[];
};

export function ListBuilderForm({
  userId,
  username,
  entries,
}: ListBuilderFormProps) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const entryMap = useMemo(
    () => new Map(entries.map((entry) => [entry.id, entry])),
    [entries]
  );

  const selectedEntries = useMemo(
    () =>
      selectedIds
        .map((id) => entryMap.get(id))
        .filter((e): e is ListCandidateEntry => Boolean(e)),
    [selectedIds, entryMap]
  );

  const previewSlug = useMemo(() => slugifyListTitle(title), [title]);

  function toggleEntry(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function moveEntry(index: number, direction: -1 | 1) {
    setSelectedIds((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      const temp = next[index];
      next[index] = next[target];
      next[target] = temp;
      return next;
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setError("Give your list a title.");
      return;
    }
    if (cleanTitle.length > 80) {
      setError("Title must be 80 characters or fewer.");
      return;
    }
    if (selectedIds.length === 0) {
      setError("Select at least one logged dish to rank in this list.");
      return;
    }

    setSaving(true);
    const supabase = createClient();
    let createdListId: string | null = null;

    try {
      // Ensure unique slug for this user
      const baseSlug = slugifyListTitle(cleanTitle);
      const { data: existingLists } = await supabase
        .from("lists")
        .select("slug")
        .eq("user_id", userId);

      const usedSlugs = new Set((existingLists ?? []).map((l) => l.slug));
      let finalSlug = baseSlug;
      let counter = 2;
      while (usedSlugs.has(finalSlug)) {
        finalSlug = `${baseSlug}-${counter}`;
        counter += 1;
      }

      const { data: createdList, error: listError } = await supabase
        .from("lists")
        .insert({
          user_id: userId,
          mode: "food",
          title: cleanTitle,
          slug: finalSlug,
        })
        .select("id, slug")
        .single();

      if (listError || !createdList) {
        throw new Error(listError?.message || "Could not create list.");
      }

      createdListId = createdList.id;

      const listItemsPayload = selectedIds.map((entryId, index) => ({
        list_id: createdList.id,
        entry_id: entryId,
        rank_order: index + 1,
      }));

      const { error: itemsError } = await supabase
        .from("list_items")
        .insert(listItemsPayload);

      if (itemsError) {
        throw new Error(itemsError.message);
      }

      createdListId = null;
      router.refresh();
      router.push(`/u/${username}/list/${createdList.slug}`);
    } catch (err) {
      if (createdListId) {
        await supabase.from("lists").delete().eq("id", createdListId);
      }
      setError(
        err instanceof Error ? err.message : "Could not save this list."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 rounded-2xl border border-border bg-surface p-5 sm:p-8"
      noValidate
    >
      <div className="space-y-1 border-b border-border pb-4">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Create a ranked list
        </h1>
        <p className="text-sm text-muted">
          Rank your favourite logged dishes and share the link with friends.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-danger-border bg-danger-bg px-3.5 py-3 text-sm text-danger"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <div className="space-y-1.5">
        <label
          htmlFor="list-title"
          className="block text-sm font-semibold text-foreground"
        >
          List Title <span className="text-danger">*</span>
        </label>
        <input
          id="list-title"
          name="title"
          type="text"
          required
          maxLength={80}
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="My Top 5 Biryanis in Hyderabad"
          className="block min-h-11 w-full rounded-xl border border-border-strong bg-background px-3.5 text-sm text-foreground placeholder:text-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
        />
        <p className="truncate font-mono text-xs text-muted">
          /u/{username}/list/{previewSlug}
        </p>
      </div>

      {/* Selected ranked items */}
      <section className="space-y-3" aria-label="Ranked dishes">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-foreground">
            Ranked Order ({selectedEntries.length})
          </h2>
          {selectedEntries.length > 0 && (
            <span className="text-xs text-muted">
              Use arrows to adjust rank
            </span>
          )}
        </div>

        {selectedEntries.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border-strong bg-background px-4 py-6 text-center text-xs text-muted">
            Select dishes from your diary below to build your ranking.
          </div>
        ) : (
          <ol className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-background">
            {selectedEntries.map((item, idx) => (
              <li
                key={item.id}
                className="flex items-center justify-between gap-2 px-3 py-2.5 sm:px-4"
              >
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-accent/30 bg-accent-soft font-mono text-xs font-semibold text-accent-soft-fg">
                    #{idx + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">
                      {item.dish_name}
                    </p>
                    <p className="truncate text-xs text-muted">
                      {item.place_name}
                      {item.rating !== null
                        ? ` · ${Number(item.rating).toFixed(1)} ★`
                        : ""}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => moveEntry(idx, -1)}
                    disabled={idx === 0}
                    aria-label={`Move ${item.dish_name} up`}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-border bg-surface text-foreground transition-colors hover:border-border-strong disabled:opacity-40 sm:h-8 sm:w-8"
                  >
                    <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveEntry(idx, 1)}
                    disabled={idx === selectedEntries.length - 1}
                    aria-label={`Move ${item.dish_name} down`}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-border bg-surface text-foreground transition-colors hover:border-border-strong disabled:opacity-40 sm:h-8 sm:w-8"
                  >
                    <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleEntry(item.id)}
                    aria-label={`Remove ${item.dish_name} from list`}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-border bg-surface text-muted transition-colors hover:border-danger-border hover:bg-danger-bg hover:text-danger sm:h-8 sm:w-8"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </li>
            ))}
          </ol>
        )}
      </section>

      {/* Pick from user's logged dishes */}
      <section className="space-y-3" aria-label="Your logged dishes">
        <h2 className="text-sm font-semibold text-foreground">
          Add from your logged dishes
        </h2>

        {entries.length === 0 ? (
          <div className="rounded-xl border border-border bg-surface-muted px-4 py-8 text-center">
            <p className="text-sm font-medium text-foreground">
              You haven&apos;t logged any dishes yet
            </p>
            <p className="mt-1 text-xs text-muted">
              Log a few dishes first so you can rank them in a shareable list.
            </p>
            <Link
              href="/log"
              className="mt-4 inline-flex min-h-11 items-center gap-1.5 rounded-full bg-accent px-4 text-xs font-medium text-accent-fg hover:bg-accent-hover sm:min-h-8"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Log a dish
            </Link>
          </div>
        ) : (
          <ul className="max-h-72 divide-y divide-border overflow-y-auto rounded-xl border border-border bg-background">
            {entries.map((entry) => {
              const selected = selectedIds.includes(entry.id);
              return (
                <li key={entry.id}>
                  <button
                    type="button"
                    onClick={() => toggleEntry(entry.id)}
                    aria-pressed={selected}
                    className={`flex min-h-11 w-full items-center justify-between gap-3 px-4 py-2.5 text-left transition-colors ${
                      selected ? "bg-accent-soft/60" : "hover:bg-surface-muted"
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">
                        {entry.dish_name}
                      </p>
                      <p className="flex items-center gap-1 truncate text-xs text-muted">
                        <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                        <span className="truncate">
                          {entry.place_name}
                          {entry.place_area ? `, ${entry.place_area}` : ""}
                        </span>
                        {entry.rating !== null && (
                          <span className="shrink-0">
                            · {Number(entry.rating).toFixed(1)} ★
                          </span>
                        )}
                      </p>
                    </div>

                    <span
                      className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                        selected
                          ? "border-accent/40 bg-accent text-accent-fg"
                          : "border-border bg-surface text-muted"
                      }`}
                    >
                      {selected ? (
                        <>
                          <Check className="h-3 w-3" aria-hidden="true" />
                          Added
                        </>
                      ) : (
                        <>
                          <Plus className="h-3 w-3" aria-hidden="true" />
                          Add
                        </>
                      )}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <div className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-end">
        <Link
          href={`/u/${username}?tab=lists`}
          className="inline-flex min-h-11 items-center justify-center rounded-full border border-border bg-background px-5 text-sm font-medium text-foreground transition-colors hover:border-border-strong"
        >
          Cancel
        </Link>
        <button
          type="submit"
          disabled={saving || entries.length === 0}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-accent px-6 text-sm font-medium text-accent-fg transition-colors hover:bg-accent-hover disabled:opacity-60"
        >
          {saving && (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          )}
          {saving ? "Publishing..." : "Publish list"}
        </button>
      </div>
    </form>
  );
}
