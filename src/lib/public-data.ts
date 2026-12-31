import { cacheLife } from "next/cache";
import { MAJOR_CITIES } from "@/lib/external-places";
import { createPublicClient } from "@/lib/supabase/public";

export type PublicFoodEntry = {
  id: string;
  user_id: string;
  rating: number | null;
  review: string | null;
  logged_date: string;
  created_at: string;
  is_revisit: boolean;
  profile: {
    username: string;
    display_name: string | null;
    avatar_url: string | null;
    curator_badge: string | null;
  } | null;
  food: {
    dish_name: string;
    price_inr: number | null;
    photo_url: string | null;
    tags: string[] | null;
    place: {
      id: string;
      name: string;
      area: string | null;
      city: string;
    } | null;
  } | null;
};

export type PublicPlaceSummary = {
  id: string;
  name: string;
  area: string | null;
  city: string;
  cuisine: string | null;
};

export type PublicListSummary = {
  id: string;
  title: string;
  slug: string;
  user_id: string;
  created_at: string;
  itemCount: number;
  author: {
    username: string;
    display_name: string | null;
    avatar_url: string | null;
    curator_badge: string | null;
  } | null;
};

export async function getCachedCityDirectory(): Promise<{
  cityPills: string[];
  cityCounts: Record<string, number>;
}> {
  "use cache";
  cacheLife({ stale: 60, revalidate: 300, expire: 900 });

  const supabase = createPublicClient();
  const { data } = await supabase.rpc("get_city_place_counts");

  const cityCounts: Record<string, number> = {};
  const extraCities = new Set<string>();

  for (const row of data ?? []) {
    const city = row.city?.trim();
    if (!city) continue;
    cityCounts[city] = Number(row.place_count) || 0;
    if (!(MAJOR_CITIES as readonly string[]).includes(city)) {
      extraCities.add(city);
    }
  }

  return {
    cityPills: [
      "All",
      ...MAJOR_CITIES,
      ...Array.from(extraCities).sort((a, b) => a.localeCompare(b)),
    ],
    cityCounts,
  };
}

export async function getCachedPublicPlacesByCity(
  activeCity: string,
  limit = 12
): Promise<PublicPlaceSummary[]> {
  "use cache";
  cacheLife({ stale: 60, revalidate: 300, expire: 900 });

  const supabase = createPublicClient();
  let query = supabase
    .from("places")
    .select("id, name, area, city, cuisine")
    .order("city", { ascending: true })
    .order("name", { ascending: true })
    .limit(limit);

  if (activeCity && activeCity !== "All") {
    query = query.ilike("city", activeCity);
  }

  const { data } = await query;
  return data ?? [];
}

export async function getCachedPublicRecentEntries(
  limit = 48
): Promise<PublicFoodEntry[]> {
  "use cache";
  cacheLife({ stale: 30, revalidate: 60, expire: 300 });

  const supabase = createPublicClient();
  const { data } = await supabase
    .from("entries")
    .select(
      `
      id,
      user_id,
      rating,
      review,
      logged_date,
      created_at,
      is_revisit,
      profiles!entries_user_id_fkey ( username, display_name, avatar_url, curator_badge ),
      food_entries (
        dish_name,
        price_inr,
        photo_url,
        tags,
        places ( id, name, area, city )
      )
    `
    )
    .eq("mode", "food")
    .order("logged_date", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(limit);

  return (data ?? []).map((row) => {
    const p = Array.isArray(row.profiles) ? row.profiles[0] : row.profiles;
    const food = Array.isArray(row.food_entries)
      ? row.food_entries[0]
      : row.food_entries;
    const place = food
      ? Array.isArray(food.places)
        ? food.places[0]
        : food.places
      : null;

    return {
      id: row.id,
      user_id: row.user_id,
      rating: row.rating,
      review: row.review,
      logged_date: row.logged_date,
      created_at: row.created_at,
      is_revisit: Boolean(row.is_revisit),
      profile: p
        ? {
            username: p.username,
            display_name: p.display_name,
            avatar_url: p.avatar_url,
            curator_badge: p.curator_badge,
          }
        : null,
      food: food
        ? {
            dish_name: food.dish_name,
            price_inr: food.price_inr,
            photo_url: food.photo_url,
            tags: food.tags,
            place: place
              ? {
                  id: place.id,
                  name: place.name,
                  area: place.area,
                  city: place.city,
                }
              : null,
          }
        : null,
    };
  });
}

export async function getCachedPublicLists(
  limit = 24
): Promise<PublicListSummary[]> {
  "use cache";
  cacheLife({ stale: 30, revalidate: 60, expire: 300 });

  const supabase = createPublicClient();
  const { data } = await supabase
    .from("lists")
    .select(
      `
      id,
      title,
      slug,
      user_id,
      created_at,
      profiles!lists_user_id_fkey ( username, display_name, avatar_url, curator_badge ),
      list_items ( count )
    `
    )
    .eq("mode", "food")
    .order("created_at", { ascending: false })
    .limit(limit);

  return (data ?? []).map((row) => {
    const p = Array.isArray(row.profiles) ? row.profiles[0] : row.profiles;
    const itemsAgg = Array.isArray(row.list_items) ? row.list_items[0] : null;
    const itemCount =
      itemsAgg && typeof itemsAgg.count === "number" ? itemsAgg.count : 0;

    return {
      id: row.id,
      title: row.title,
      slug: row.slug,
      user_id: row.user_id,
      created_at: row.created_at,
      itemCount,
      author: p
        ? {
            username: p.username,
            display_name: p.display_name,
            avatar_url: p.avatar_url,
            curator_badge: p.curator_badge,
          }
        : null,
    };
  });
}
