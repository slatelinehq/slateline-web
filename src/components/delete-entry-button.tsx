"use client";

import { Loader2, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { extractDishPhotoPath } from "@/lib/validators";

type DeleteEntryButtonProps = {
  entryId: string;
  userId: string;
  photoUrl: string | null;
};

export function DeleteEntryButton({
  entryId,
  userId,
  photoUrl,
}: DeleteEntryButtonProps) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDelete() {
    setDeleting(true);
    setError(null);
    const supabase = createClient();

    try {
      const { error: deleteError } = await supabase
        .from("entries")
        .delete()
        .eq("id", entryId)
        .eq("user_id", userId);

      if (deleteError) {
        setError("Could not delete entry.");
        setDeleting(false);
        return;
      }

      const storagePath = extractDishPhotoPath(photoUrl, userId);
      if (storagePath) {
        await supabase.storage.from("dish-photos").remove([storagePath]);
      }

      router.refresh();
    } catch {
      setError("Could not delete entry.");
      setDeleting(false);
    }
  }

  if (confirming) {
    return (
      <div className="flex flex-wrap items-center gap-1.5">
        {error && <span className="text-xs text-danger">{error}</span>}
        <span className="text-xs text-muted">Delete?</span>
        <button
          type="button"
          onClick={handleDelete}
          disabled={deleting}
          className="inline-flex min-h-11 items-center gap-1 rounded-full border border-danger-border bg-danger-bg px-3 text-xs font-medium text-danger transition-colors hover:opacity-90 disabled:opacity-60 sm:min-h-7 sm:px-2.5"
        >
          {deleting && (
            <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
          )}
          Confirm
        </button>
        <button
          type="button"
          onClick={() => {
            setConfirming(false);
            setError(null);
          }}
          disabled={deleting}
          className="inline-flex min-h-11 items-center rounded-full border border-border bg-background px-3 text-xs font-medium text-muted transition-colors hover:text-foreground disabled:opacity-60 sm:min-h-7 sm:px-2.5"
        >
          Cancel
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setConfirming(true)}
      aria-label="Delete dish entry"
      className="inline-flex min-h-11 items-center gap-1 rounded-full border border-transparent px-2.5 text-xs font-medium text-muted transition-colors hover:border-danger-border hover:bg-danger-bg hover:text-danger sm:min-h-7 sm:px-2"
    >
      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
      <span>Delete</span>
    </button>
  );
}
