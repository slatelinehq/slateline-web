"use client";

import { Bookmark, BookmarkCheck, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

type WishlistButtonProps = {
  placeId: string;
  dishName?: string | null;
  menuItemId?: string | null;
  priceInr?: number | null;
  initialWishlistId?: string | null;
  currentUserId?: string | null;
  redirectPath?: string;
  variant?: "compact" | "full";
  label?: string;
};

export function WishlistButton({
  placeId,
  dishName = null,
  menuItemId = null,
  priceInr = null,
  initialWishlistId = null,
  currentUserId = null,
  redirectPath = "/",
  variant = "full",
  label,
}: WishlistButtonProps) {
  const router = useRouter();
  const [wishlistId, setWishlistId] = useState<string | null>(
    initialWishlistId
  );
  const [pending, setPending] = useState(false);

  const saved = Boolean(wishlistId);
  const cleanDish = dishName?.trim() || null;

  async function handleToggle(event: React.MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
    event.stopPropagation();

    if (!currentUserId) {
      router.push(`/login?next=${encodeURIComponent(redirectPath)}`);
      return;
    }

    const prevId = wishlistId;
    setPending(true);
    const supabase = createClient();

    try {
      if (prevId) {
        setWishlistId(null);
        const { error } = await supabase
          .from("wishlist_items")
          .delete()
          .eq("id", prevId)
          .eq("user_id", currentUserId);
        if (error) {
          setWishlistId(prevId);
          return;
        }
      } else {
        setWishlistId("pending");
        const { data, error } = await supabase
          .from("wishlist_items")
          .insert({
            user_id: currentUserId,
            place_id: placeId,
            menu_item_id: menuItemId ?? null,
            dish_name: cleanDish,
            price_inr: priceInr ?? null,
          })
          .select("id")
          .single();

        if (error) {
          if (error.code === "23505") {
            // Sync existing saved row ID
            const { data: existingRows } = await supabase
              .from("wishlist_items")
              .select("id, dish_name")
              .eq("user_id", currentUserId)
              .eq("place_id", placeId);

            const needle = (cleanDish ?? "").toLowerCase();
            const match = (existingRows ?? []).find(
              (r) => (r.dish_name?.trim().toLowerCase() ?? "") === needle
            );
            setWishlistId(match?.id ?? null);
          } else {
            setWishlistId(null);
          }
          return;
        }

        setWishlistId(data?.id ?? null);
      }

      router.refresh();
    } catch {
      setWishlistId(prevId);
    } finally {
      setPending(false);
    }
  }

  const targetDesc = cleanDish ? `"${cleanDish}"` : "this spot";
  const ariaLabel = saved
    ? `Remove ${targetDesc} from Want to Try`
    : `Save ${targetDesc} to Want to Try`;

  if (variant === "compact") {
    return (
      <button
        type="button"
        onClick={handleToggle}
        disabled={pending}
        aria-pressed={saved}
        aria-label={ariaLabel}
        title={saved ? "Saved in Want to Try" : "Want to try"}
        className={`btn-tactile inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border disabled:opacity-60 sm:h-7 sm:w-7 ${
          saved
            ? "border-accent/40 bg-accent-soft text-accent-soft-fg"
            : "border-border bg-background text-muted hover:border-border-strong hover:text-foreground"
        }`}
      >
        {pending ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
        ) : saved ? (
          <BookmarkCheck className="h-3.5 w-3.5" aria-hidden="true" />
        ) : (
          <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
        )}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={pending}
      aria-pressed={saved}
      aria-label={ariaLabel}
      className={`btn-tactile inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full border px-4 text-xs font-medium whitespace-nowrap disabled:opacity-60 sm:min-h-10 ${
        saved
          ? "border-accent/40 bg-accent-soft text-accent-soft-fg"
          : "border-border bg-background text-foreground hover:border-border-strong"
      }`}
    >
      {pending ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
      ) : saved ? (
        <BookmarkCheck className="h-3.5 w-3.5" aria-hidden="true" />
      ) : (
        <Bookmark className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
      )}
      <span>{saved ? "Saved" : label ?? "Want to try"}</span>
    </button>
  );
}
