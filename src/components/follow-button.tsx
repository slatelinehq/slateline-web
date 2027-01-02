"use client";

import { Check, Loader2, UserPlus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

type FollowButtonProps = {
  targetUserId: string;
  targetUsername: string;
  initialIsFollowing: boolean;
  currentUserId?: string | null;
  size?: "sm" | "md";
};

export function FollowButton({
  targetUserId,
  targetUsername,
  initialIsFollowing,
  currentUserId = null,
  size = "md",
}: FollowButtonProps) {
  const router = useRouter();
  const [isFollowing, setIsFollowing] = useState(initialIsFollowing);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Never show Follow button for one's own account
  if (currentUserId && currentUserId === targetUserId) {
    return null;
  }

  async function handleToggle() {
    setError(null);

    if (!currentUserId) {
      router.push(`/login?next=${encodeURIComponent(`/u/${targetUsername}`)}`);
      return;
    }

    const nextState = !isFollowing;
    setIsFollowing(nextState);
    setPending(true);

    const supabase = createClient();
    try {
      if (nextState) {
        const { error: insertError } = await supabase.from("follows").insert({
          follower_id: currentUserId,
          following_id: targetUserId,
        });
        if (insertError) {
          // Ignore duplicate key conflict if already followed in another tab
          if (insertError.code !== "23505") {
            throw insertError;
          }
        }
      } else {
        const { error: deleteError } = await supabase
          .from("follows")
          .delete()
          .eq("follower_id", currentUserId)
          .eq("following_id", targetUserId);
        if (deleteError) {
          throw deleteError;
        }
      }

      router.refresh();
    } catch {
      // Roll back optimistic state on error
      setIsFollowing(!nextState);
      setError("Could not update follow status.");
    } finally {
      setPending(false);
    }
  }

  const sizeClasses =
    size === "sm"
      ? "min-h-11 px-3.5 text-xs sm:min-h-8 sm:px-3"
      : "min-h-11 px-4 text-sm sm:min-h-9";

  return (
    <div className="inline-flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={handleToggle}
        disabled={pending}
        aria-pressed={isFollowing}
        aria-label={
          isFollowing
            ? `Unfollow @${targetUsername}`
            : `Follow @${targetUsername}`
        }
        className={`btn-tactile inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full border font-medium whitespace-nowrap disabled:opacity-60 ${sizeClasses} ${
          isFollowing
            ? "border-border bg-surface-muted text-foreground hover:border-danger-border hover:bg-danger-bg hover:text-danger"
            : "btn-primary-gloss border-accent bg-accent text-accent-fg hover:bg-accent-hover"
        }`}
      >
        {pending ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
        ) : isFollowing ? (
          <Check className="h-3.5 w-3.5" aria-hidden="true" />
        ) : (
          <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
        )}
        <span>{isFollowing ? "Following" : "Follow"}</span>
      </button>
      {error && (
        <span role="alert" className="text-[11px] text-danger">
          {error}
        </span>
      )}
    </div>
  );
}
