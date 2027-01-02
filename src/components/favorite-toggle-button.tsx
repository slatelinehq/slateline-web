"use client";

import { Loader2, Pin } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

type FavoriteToggleButtonProps = {
  entryId: string;
  userId: string;
  initialIsFavorite: boolean;
};

export function FavoriteToggleButton({
  entryId,
  userId,
  initialIsFavorite,
}: FavoriteToggleButtonProps) {
  const router = useRouter();
  const [isFav, setIsFav] = useState(initialIsFavorite);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleToggle() {
    setError(null);
    setPending(true);
    const supabase = createClient();

    try {
      if (isFav) {
        const { error: delError } = await supabase
          .from("profile_favorites")
          .delete()
          .eq("user_id", userId)
          .eq("entry_id", entryId);

        if (delError) {
          setError("Could not unpin favorite.");
          return;
        }
        setIsFav(false);
        router.refresh();
        return;
      }

      // Check existing pinned positions (1..4)
      const { data: existing } = await supabase
        .from("profile_favorites")
        .select("position")
        .eq("user_id", userId);

      const used = new Set((existing ?? []).map((r) => r.position));
      let nextPos: number | null = null;
      for (const slot of [1, 2, 3, 4]) {
        if (!used.has(slot)) {
          nextPos = slot;
          break;
        }
      }

      if (nextPos === null) {
        setError("You already have 4 favorites pinned — unpin one first");
        return;
      }

      const { error: insError } = await supabase
        .from("profile_favorites")
        .insert({
          user_id: userId,
          entry_id: entryId,
          position: nextPos,
        });

      if (insError) {
        setError("Could not pin favorite.");
        return;
      }

      setIsFav(true);
      router.refresh();
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="inline-flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={handleToggle}
        disabled={pending}
        aria-pressed={isFav}
        aria-label={isFav ? "Unpin from favorites" : "Pin to favorites"}
        title={isFav ? "Pinned favorite (click to unpin)" : "Pin to Top-4 Favorites"}
        className={`btn-tactile inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border disabled:opacity-60 sm:h-7 sm:w-7 ${
          isFav
            ? "border-accent/40 bg-accent-soft text-accent-soft-fg"
            : "border-border bg-background text-muted hover:border-border-strong hover:text-foreground"
        }`}
      >
        {pending ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
        ) : (
          <Pin
            className={`h-3.5 w-3.5 ${isFav ? "fill-accent text-accent" : ""}`}
            aria-hidden="true"
          />
        )}
      </button>
      {error && (
        <span role="alert" className="max-w-52 text-right text-[11px] text-danger">
          {error}
        </span>
      )}
    </div>
  );
}
