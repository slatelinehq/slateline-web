"use client";

import { Check, Loader2, MapPin, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { WishlistButton } from "@/components/wishlist-button";
import { createClient } from "@/lib/supabase/client";
import { formatInr } from "@/lib/validators";

export type WishlistDisplayItem = {
  id: string;
  user_id: string;
  place_id: string;
  menu_item_id: string | null;
  dish_name: string | null;
  price_inr: number | null;
  note: string | null;
  place: {
    id: string;
    name: string;
    area: string | null;
    city: string;
  } | null;
};

type WishlistItemCardProps = {
  item: WishlistDisplayItem;
  isOwner: boolean;
  currentUserId: string | null;
  viewerSavedKeyMap?: Map<string, string>;
  redirectPath?: string;
};

export function WishlistItemCard({
  item,
  isOwner,
  currentUserId,
  viewerSavedKeyMap,
  redirectPath = "/wishlist",
}: WishlistItemCardProps) {
  const router = useRouter();
  const [note, setNote] = useState(item.note ?? "");
  const [savingNote, setSavingNote] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const place = item.place;
  const locationText = [place?.area, place?.city].filter(Boolean).join(", ");
  const logHref = `/log?spot=${item.place_id}&dish=${encodeURIComponent(
    item.dish_name ?? ""
  )}&price=${item.price_inr ?? ""}&wishlistId=${item.id}`;

  const lookupKey = `${item.place_id}::${(item.dish_name ?? "").trim().toLowerCase()}`;
  const viewerSavedId = viewerSavedKeyMap?.get(lookupKey) ?? null;

  async function handleSaveNote() {
    setError(null);
    setSavedNotice(false);
    setSavingNote(true);
    const supabase = createClient();

    try {
      const trimmed = note.trim();
      if (trimmed.length > 200) {
        setError("Note must be 200 characters or fewer.");
        return;
      }

      const { error: updateError } = await supabase
        .from("wishlist_items")
        .update({ note: trimmed || null })
        .eq("id", item.id)
        .eq("user_id", item.user_id);

      if (updateError) {
        setError("Could not save note.");
        return;
      }

      setNote(trimmed);
      setSavedNotice(true);
      window.setTimeout(() => setSavedNotice(false), 1800);
      router.refresh();
    } finally {
      setSavingNote(false);
    }
  }

  async function handleRemove() {
    setError(null);
    setRemoving(true);
    const supabase = createClient();

    try {
      const { error: delError } = await supabase
        .from("wishlist_items")
        .delete()
        .eq("id", item.id)
        .eq("user_id", item.user_id);

      if (delError) {
        setError("Could not remove item.");
        setRemoving(false);
        return;
      }

      router.refresh();
    } catch {
      setError("Could not remove item.");
      setRemoving(false);
    }
  }

  return (
    <article className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            {item.dish_name ? (
              <h3 className="break-words text-base font-semibold text-foreground">
                {item.dish_name}
              </h3>
            ) : (
              <span className="rounded-full border border-border bg-surface-muted px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-muted">
                Whole spot
              </span>
            )}
            {item.price_inr !== null && (
              <span className="rounded-full border border-border bg-surface-muted px-2.5 py-0.5 text-xs font-medium text-foreground">
                {formatInr(item.price_inr)}
              </span>
            )}
          </div>

          {place && (
            <Link
              href={`/spot/${place.id}`}
              className="inline-flex max-w-full flex-wrap items-center gap-1 text-sm text-muted hover:text-accent"
            >
              <MapPin
                className="h-3.5 w-3.5 shrink-0 text-accent"
                aria-hidden="true"
              />
              <span className="break-words font-medium text-foreground/90 underline-offset-2 hover:underline">
                {place.name}
              </span>
              {locationText && <span>· {locationText}</span>}
            </Link>
          )}
        </div>

        {!isOwner && (
          <WishlistButton
            placeId={item.place_id}
            dishName={item.dish_name}
            menuItemId={item.menu_item_id}
            priceInr={item.price_inr}
            initialWishlistId={viewerSavedId}
            currentUserId={currentUserId}
            redirectPath={redirectPath}
            variant="compact"
          />
        )}
      </div>

      {isOwner ? (
        <div className="space-y-2">
          <div className="flex gap-2">
            <input
              id={`wishlist-note-${item.id}`}
              name={`note_${item.id}`}
              type="text"
              maxLength={200}
              value={note}
              onChange={(event) => {
                setNote(event.target.value);
                setSavedNotice(false);
              }}
              placeholder="Add a personal reminder (e.g., ask for extra salan)..."
              aria-label="Personal reminder note"
              className="min-h-11 min-w-0 flex-1 rounded-xl border border-border bg-background px-3 text-xs text-foreground placeholder:text-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
            />
            <button
              type="button"
              onClick={handleSaveNote}
              disabled={savingNote}
              className="inline-flex min-h-11 shrink-0 items-center gap-1 rounded-xl border border-border bg-surface-muted px-3 text-xs font-medium text-foreground hover:border-border-strong disabled:opacity-60"
            >
              {savingNote ? (
                <Loader2
                  className="h-3.5 w-3.5 animate-spin"
                  aria-hidden="true"
                />
              ) : savedNotice ? (
                <Check className="h-3.5 w-3.5 text-success" aria-hidden="true" />
              ) : null}
              {savedNotice ? "Saved" : "Save note"}
            </button>
          </div>
          {error && <p className="text-xs text-danger">{error}</p>}
        </div>
      ) : (
        item.note && (
          <p className="break-words text-xs leading-relaxed text-muted">
            {item.note}
          </p>
        )
      )}

      {isOwner && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
          <Link
            href={logHref}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-accent px-4 text-xs font-medium text-accent-fg transition-colors hover:bg-accent-hover sm:min-h-8"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Mark eaten &amp; Log
          </Link>

          <button
            type="button"
            onClick={handleRemove}
            disabled={removing}
            className="inline-flex min-h-11 items-center gap-1 rounded-full border border-transparent px-3 text-xs font-medium text-muted transition-colors hover:border-danger-border hover:bg-danger-bg hover:text-danger disabled:opacity-60 sm:min-h-8"
          >
            {removing ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            Remove
          </button>
        </div>
      )}
    </article>
  );
}
