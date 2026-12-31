import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import {
  ListBuilderForm,
  type ListCandidateEntry,
} from "@/components/list-builder-form";
import { getAuthSession } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "New ranked list",
  description: "Build a shareable ranked food list on Slateline.",
};

async function NewListContent() {
  const { userId, profile } = await getAuthSession();

  if (!userId) {
    redirect("/login?next=%2Flists%2Fnew");
  }

  const supabase = await createClient();
  const { data } = await supabase
    .from("entries")
    .select(
      `
      id,
      rating,
      logged_date,
      food_entries (
        dish_name,
        places (
          name,
          area
        )
      )
    `
    )
    .eq("user_id", userId)
    .eq("mode", "food")
    .order("logged_date", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(100);

  const entries: ListCandidateEntry[] = [];
  for (const row of data ?? []) {
    const food = Array.isArray(row.food_entries)
      ? row.food_entries[0]
      : row.food_entries;
    if (!food) continue;
    const place = Array.isArray(food.places) ? food.places[0] : food.places;

    entries.push({
      id: row.id,
      dish_name: food.dish_name,
      place_name: place?.name ?? "Unknown spot",
      place_area: place?.area ?? null,
      rating: row.rating,
      logged_date: row.logged_date,
    });
  }

  return (
    <ListBuilderForm
      userId={userId}
      username={profile?.username ?? "account"}
      entries={entries}
    />
  );
}

function NewListSkeleton() {
  return (
    <div
      className="h-96 rounded-2xl border border-border bg-surface p-8"
      aria-label="Loading list builder"
      aria-busy="true"
    />
  );
}

export default function NewListPage() {
  return (
    <div className="mx-auto w-full max-w-2xl">
      <Suspense fallback={<NewListSkeleton />}>
        <NewListContent />
      </Suspense>
    </div>
  );
}
