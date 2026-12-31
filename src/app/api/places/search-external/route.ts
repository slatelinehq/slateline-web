import { NextResponse, type NextRequest } from "next/server";
import {
  normalizeCityAlias,
  normalizeSearchQueryWithCityAliases,
  type ExternalPlaceResult,
} from "@/lib/external-places";

const USER_AGENT = "Slateline/1.0 (slatelinehq@gmail.com)";
const FETCH_TIMEOUT_MS = 4000;
const INDIA_BBOX = "68.1,6.5,97.4,35.7";
const FOOD_OSM_TAGS = [
  "amenity:restaurant",
  "amenity:cafe",
  "amenity:fast_food",
  "amenity:bakery",
  "amenity:ice_cream",
  "amenity:food_court",
] as const;

type PhotonFeature = {
  geometry?: { coordinates?: [number, number] };
  properties?: {
    osm_type?: string;
    osm_id?: number | string;
    name?: string;
    district?: string;
    locality?: string;
    suburb?: string;
    neighbourhood?: string;
    city?: string;
    county?: string;
    state?: string;
    osm_value?: string;
    cuisine?: string;
  };
};

type NominatimItem = {
  osm_type?: string;
  osm_id?: number | string;
  name?: string;
  display_name?: string;
  lat?: string;
  lon?: string;
  type?: string;
  address?: {
    neighbourhood?: string;
    suburb?: string;
    city_district?: string;
    quarter?: string;
    city?: string;
    town?: string;
    village?: string;
    state_district?: string;
  };
  extratags?: {
    cuisine?: string;
  };
};

function formatCuisine(raw: string | undefined | null): string | null {
  if (!raw) return null;
  const cleaned = raw
    .split(/[;,]/)
    .map((part) => part.replace(/_/g, " ").trim())
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .slice(0, 3)
    .join(", ");
  return cleaned || null;
}

function normalizePhotonType(raw: string | undefined): string {
  if (!raw) return "node";
  const lower = raw.toLowerCase();
  if (lower === "n" || lower === "node") return "node";
  if (lower === "w" || lower === "way") return "way";
  if (lower === "r" || lower === "relation") return "relation";
  return lower;
}

async function fetchWithTimeout(url: string): Promise<Response> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    return await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent": USER_AGENT,
        Accept: "application/json",
      },
      next: { revalidate: 300 },
    });
  } finally {
    clearTimeout(timeout);
  }
}

async function searchPhoton(
  query: string,
  cityHint: string
): Promise<ExternalPlaceResult[]> {
  const params = new URLSearchParams();
  params.set("q", cityHint ? `${query} ${cityHint}` : query);
  params.set("limit", "10");
  params.set("bbox", INDIA_BBOX);
  for (const tag of FOOD_OSM_TAGS) {
    params.append("osm_tag", tag);
  }

  const res = await fetchWithTimeout(
    `https://photon.komoot.io/api/?${params.toString()}`
  );
  if (!res.ok) return [];

  const json = (await res.json()) as { features?: PhotonFeature[] };
  const results: ExternalPlaceResult[] = [];
  const seen = new Set<string>();

  for (const feature of json.features ?? []) {
    const props = feature.properties;
    const coords = feature.geometry?.coordinates;
    if (!props?.name || !props.osm_id || !coords || coords.length < 2) continue;

    const lng = Number(coords[0]);
    const lat = Number(coords[1]);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue;

    const osmId = `${normalizePhotonType(props.osm_type)}/${props.osm_id}`;
    if (seen.has(osmId)) continue;
    seen.add(osmId);

    const area =
      props.district ||
      props.locality ||
      props.suburb ||
      props.neighbourhood ||
      null;
    const city = props.city || props.county || cityHint || "India";
    const cuisine =
      formatCuisine(props.cuisine) ||
      (props.osm_value && props.osm_value !== "yes"
        ? formatCuisine(props.osm_value)
        : null);

    results.push({
      osm_id: osmId,
      name: props.name.trim(),
      area: area ? area.trim() : null,
      city: city.trim(),
      lat: Number(lat.toFixed(6)),
      lng: Number(lng.toFixed(6)),
      cuisine,
    });
  }

  return results;
}

async function searchNominatim(
  query: string,
  cityHint: string
): Promise<ExternalPlaceResult[]> {
  const params = new URLSearchParams();
  params.set("format", "jsonv2");
  params.set("addressdetails", "1");
  params.set("extratags", "1");
  params.set("countrycodes", "in");
  params.set("limit", "10");
  params.set("q", cityHint ? `${query} ${cityHint} restaurant` : `${query}`);

  const res = await fetchWithTimeout(
    `https://nominatim.openstreetmap.org/search?${params.toString()}`
  );
  if (!res.ok) return [];

  const items = (await res.json()) as NominatimItem[];
  const results: ExternalPlaceResult[] = [];
  const seen = new Set<string>();

  for (const item of items ?? []) {
    if (!item.osm_id || !item.lat || !item.lon) continue;
    const name = item.name?.trim() || item.display_name?.split(",")[0]?.trim();
    if (!name) continue;

    const lat = Number(item.lat);
    const lng = Number(item.lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue;

    const osmId = `${normalizePhotonType(item.osm_type)}/${item.osm_id}`;
    if (seen.has(osmId)) continue;
    seen.add(osmId);

    const addr = item.address;
    const area =
      addr?.neighbourhood ||
      addr?.suburb ||
      addr?.quarter ||
      addr?.city_district ||
      null;
    const city =
      addr?.city || addr?.town || addr?.village || addr?.state_district || cityHint || "India";

    results.push({
      osm_id: osmId,
      name,
      area: area ? area.trim() : null,
      city: city.trim(),
      lat: Number(lat.toFixed(6)),
      lng: Number(lng.toFixed(6)),
      cuisine:
        formatCuisine(item.extratags?.cuisine) ||
        (item.type && item.type !== "yes" ? formatCuisine(item.type) : null),
    });
  }

  return results;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const rawQuery = (searchParams.get("q") ?? "").trim();
  const rawCity = (searchParams.get("city") ?? "").trim();
  const { fullQuery, cityHint } = normalizeSearchQueryWithCityAliases(rawQuery);
  const query = fullQuery || rawQuery;
  const city = normalizeCityAlias(rawCity) || cityHint || "";

  if (query.length < 2) {
    return NextResponse.json(
      { results: [], source: "empty" },
      {
        headers: {
          "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
        },
      }
    );
  }

  try {
    const photonResults = await searchPhoton(query, city);
    if (photonResults.length > 0) {
      return NextResponse.json(
        { results: photonResults, source: "photon" },
        {
          headers: {
            "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
          },
        }
      );
    }
  } catch {
    // Fall through to Nominatim
  }

  try {
    const nominatimResults = await searchNominatim(query, city);
    if (nominatimResults.length > 0) {
      return NextResponse.json(
        { results: nominatimResults, source: "nominatim" },
        {
          headers: {
            "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
          },
        }
      );
    }
    return NextResponse.json(
      { results: [], source: "none" },
      {
        headers: {
          "Cache-Control": "public, s-maxage=120, stale-while-revalidate=300",
        },
      }
    );
  } catch {
    return NextResponse.json(
      { results: [], source: "unavailable" },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  }
}
