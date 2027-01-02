"use client";

import { Heart } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

type LikeButtonProps = {
  targetType: "entry" | "list";
  targetId: string;
  initialCount: number;
  initialLiked: boolean;
  currentUserId?: string | null;
  redirectPath?: string;
  size?: "sm" | "md";
};

export function LikeButton({
  targetType,
  targetId,
  initialCount,
  initialLiked,
  currentUserId = null,
  redirectPath = "/",
  size = "sm",
}: LikeButtonProps) {
  const router = useRouter();
  const [liked, setLiked] = useState(initialLiked);
  const [count, setCount] = useState(initialCount);
  const [pending, setPending] = useState(false);

  async function handleToggle() {
    if (!currentUserId) {
      router.push(`/login?next=${encodeURIComponent(redirectPath)}`);
      return;
    }

    const nextLiked = !liked;
    const nextCount = Math.max(0, count + (nextLiked ? 1 : -1));
    setLiked(nextLiked);
    setCount(nextCount);
    setPending(true);

    const supabase = createClient();

    try {
      if (targetType === "entry") {
        if (nextLiked) {
          const { error } = await supabase.from("entry_likes").insert({
            user_id: currentUserId,
            entry_id: targetId,
          });
          if (error && error.code !== "23505") throw error;
        } else {
          const { error } = await supabase
            .from("entry_likes")
            .delete()
            .eq("user_id", currentUserId)
            .eq("entry_id", targetId);
          if (error) throw error;
        }
      } else {
        if (nextLiked) {
          const { error } = await supabase.from("list_likes").insert({
            user_id: currentUserId,
            list_id: targetId,
          });
          if (error && error.code !== "23505") throw error;
        } else {
          const { error } = await supabase
            .from("list_likes")
            .delete()
            .eq("user_id", currentUserId)
            .eq("list_id", targetId);
          if (error) throw error;
        }
      }

      router.refresh();
    } catch {
      // Roll back optimistic toggle on failure
      setLiked(!nextLiked);
      setCount(count);
    } finally {
      setPending(false);
    }
  }

  const sizeClasses =
    size === "md"
      ? "min-h-11 px-3.5 text-xs sm:min-h-9"
      : "min-h-11 px-2.5 text-xs sm:min-h-7 sm:px-2";

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={pending}
      aria-pressed={liked}
      aria-label={
        liked
          ? `Unlike this ${targetType} (${count} likes)`
          : `Like this ${targetType} (${count} likes)`
      }
      className={`btn-tactile inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full border font-medium disabled:opacity-60 ${sizeClasses} ${
        liked
          ? "border-accent/40 bg-accent-soft text-accent-soft-fg"
          : "border-border bg-background text-muted hover:border-border-strong hover:text-foreground"
      }`}
    >
      <Heart
        className={`h-3.5 w-3.5 ${liked ? "fill-accent text-accent" : ""}`}
        aria-hidden="true"
      />
      <span>{count}</span>
    </button>
  );
}
