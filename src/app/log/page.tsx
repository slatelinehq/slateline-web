import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import {
  LogDishForm,
  type EditableDishEntry,
  type SelectableSpot,
} from "@/components/log-dish-form";
import { getAuthSession } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { isValidUuid } from "@/lib/validators";

export const metadata: Metadata = {
  title: "Log a dish",
  description:
    "Log a dish today or from a past visit, pick from the menu, compress a photo, and pin the spot.",
};

type LogPageProps = {
  searchParams: Promise<{
    spot?: string | string[];
    dish?: string | string[];
    price?: string | string[];
    wishlistId?: string | string[];
    when?: string | string[];
    edit?: string | string[];
    revisit?: string | string[];
  }>;
};

async function LogContent({ searchParams }: LogPageProps) {
  const { userId, profile } = await getAuthSession();

  const resolvedParams = await searchParams;
  const rawSpot = Array.isArray(resolvedParams.spot)
    ? resolvedParams.spot[0]
    : resolvedParams.spot;
  const rawDish = Array.isArray(resolvedParams.dish)
    ? resolvedParams.dish[0]
    : resolvedParams.dish;
  const rawPrice = Array.isArray(resolvedParams.price)
    ? resolvedParams.price[0]
    : resolvedParams.price;
  const rawWishlistId = Array.isArray(resolvedParams.wishlistId)
    ? resolvedParams.wishlistId[0]
    : resolvedParams.wishlistId;
  const rawWhen = Array.isArray(resolvedParams.when)
    ? resolvedParams.when[0]
    : resolvedParams.when;
  const rawEdit = Array.isArray(resolvedParams.edit)
    ? resolvedParams.edit[0]
    : resolvedParams.edit;
  const rawRevisit = Array.isArray(resolvedParams.revisit)
    ? resolvedParams.revisit[0]
    : resolvedParams.revisit;

  if (!userId) {
    const qs = new URLSearchParams();
    if (rawWhen) qs.set("when", rawWhen);
    if (rawEdit) qs.set("edit", rawEdit);
    if (rawSpot) qs.set("spot", rawSpot);
    if (rawDish) qs.set("dish", rawDish);
    if (rawRevisit) qs.set("revisit", rawRevisit);
    const nextPath = qs.toString() ? `/log?${qs.toString()}` : "/log";
    redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  }

  const supabase = await createClient();

  // Edit existing entry mode (?edit=<entry_id>)
  let editEntry: EditableDishEntry | null = null;
  if (rawEdit !== undefined && rawEdit.trim() !== "") {
    if (!isValidUuid(rawEdit)) {
      notFound();
    }

    const { data: existing } = await supabase
      .from("entries")
      .select(
        `
        id,
        user_id,
        mode,
        rating,
        review,
        logged_date,
        is_revisit,
        food_entries (
          dish_name,
          price_inr,
          photo_url,
          tags,
          place_id,
          places ( id, name, area, city, cuisine )
        )
      `
      )
      .eq("id", rawEdit.trim())
      .eq("user_id", userId)
      .eq("mode", "food")
      .maybeSingle();

    if (!existing) {
      notFound();
    }

    const food = Array.isArray(existing.food_entries)
      ? existing.food_entries[0]
      : existing.food_entries;
    const place = food
      ? Array.isArray(food.places)
        ? food.places[0]
        : food.places
      : null;

    if (!food) {
      notFound();
    }

    editEntry = {
      id: existing.id,
      rating: existing.rating !== null ? Number(existing.rating) : 4.0,
      review: existing.review ?? "",
      logged_date: existing.logged_date,
      is_revisit: Boolean(existing.is_revisit),
      dish_name: food.dish_name,
      price_inr: food.price_inr,
      photo_url: food.photo_url,
      tags: food.tags ?? [],
      place: place
        ? {
            id: place.id,
            name: place.name,
            area: place.area,
            city: place.city,
            cuisine: place.cuisine ?? null,
          }
        : null,
    };
  }

  let initialSpot: SelectableSpot | null = editEntry?.place ?? null;
  if (!editEntry && isValidUuid(rawSpot)) {
    const { data } = await supabase
      .from("places")
      .select("id, name, area, city, cuisine")
      .eq("id", rawSpot!.trim())
      .maybeSingle();

    if (data) {
      initialSpot = data;
    }
  }

  const initialDishName = editEntry
    ? editEntry.dish_name
    : (rawDish?.trim().slice(0, 120) ?? "");
  const initialPrice = editEntry
    ? editEntry.price_inr !== null
      ? String(editEntry.price_inr)
      : ""
    : rawPrice && /^\d+$/.test(rawPrice.trim())
      ? rawPrice.trim()
      : "";

  const initialWishlistId =
    !editEntry && isValidUuid(rawWishlistId) ? rawWishlistId!.trim() : null;

  const initialWhenPast = rawWhen?.trim().toLowerCase() === "past";
  const initialRevisit = rawRevisit?.trim() === "1";

  return (
    <LogDishForm
      userId={userId}
      username={profile?.username ?? null}
      defaultCity={profile?.city || "Hyderabad"}
      initialSpot={initialSpot}
      initialDishName={initialDishName}
      initialPrice={initialPrice}
      initialWishlistId={initialWishlistId}
      initialWhenPast={initialWhenPast}
      initialRevisit={initialRevisit}
      editEntry={editEntry}
    />
  );
}

function LogSkeleton() {
  return (
    <div
      className="h-[32rem] w-full rounded-2xl border border-border bg-surface p-6"
      aria-label="Loading dish logger"
      aria-busy="true"
    />
  );
}

export default function LogPage({ searchParams }: LogPageProps) {
  return (
    <div className="mx-auto w-full max-w-2xl">
      <Suspense fallback={<LogSkeleton />}>
        <LogContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
