"use client";

import { Loader2, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

type DeleteListButtonProps = {
  listId: string;
  userId: string;
  username: string;
};

export function DeleteListButton({
  listId,
  userId,
  username,
}: DeleteListButtonProps) {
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
        .from("lists")
        .delete()
        .eq("id", listId)
        .eq("user_id", userId);

      if (deleteError) {
        setError("Could not delete list.");
        setDeleting(false);
        return;
      }

      router.refresh();
      router.push(`/u/${username}?tab=lists`);
    } catch {
      setError("Could not delete list.");
      setDeleting(false);
    }
  }

  if (confirming) {
    return (
      <div className="flex flex-wrap items-center gap-2">
        {error && <span className="text-xs text-danger">{error}</span>}
        <span className="text-xs text-muted">Delete this list?</span>
        <button
          type="button"
          onClick={handleDelete}
          disabled={deleting}
          className="inline-flex min-h-11 items-center gap-1 rounded-full border border-danger-border bg-danger-bg px-3.5 text-xs font-medium text-danger disabled:opacity-60 sm:min-h-8"
        >
          {deleting && (
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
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
          className="inline-flex min-h-11 items-center rounded-full border border-border bg-background px-3.5 text-xs font-medium text-muted hover:text-foreground sm:min-h-8"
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
      className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-border bg-background px-3.5 text-xs font-medium text-muted transition-colors hover:border-danger-border hover:bg-danger-bg hover:text-danger sm:min-h-8"
    >
      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
      Delete list
    </button>
  );
}
