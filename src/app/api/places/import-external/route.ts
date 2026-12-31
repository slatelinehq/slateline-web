import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

type ImportPayload = {
  osm_id?: unknown;
  name?: unknown;
  area?: unknown;
  city?: unknown;
  lat?: unknown;
  lng?: unknown;
  cuisine?: unknown;
};

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: "Authentication required to import a restaurant." },
      { status: 401 }
    );
  }

  let body: ImportPayload;
  try {
    body = (await request.json()) as ImportPayload;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const osmId = typeof body.osm_id === "string" ? body.osm_id.trim() : "";
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const area =
    typeof body.area === "string" && body.area.trim()
      ? body.area.trim().slice(0, 100)
      : null;
  const city =
    typeof body.city === "string" && body.city.trim()
      ? body.city.trim().slice(0, 80)
      : "India";
  const cuisine =
    typeof body.cuisine === "string" && body.cuisine.trim()
      ? body.cuisine.trim().slice(0, 120)
      : null;

  const lat =
    typeof body.lat === "number" && Number.isFinite(body.lat) && body.lat >= -90 && body.lat <= 90
      ? Number(body.lat.toFixed(6))
      : null;
  const lng =
    typeof body.lng === "number" && Number.isFinite(body.lng) && body.lng >= -180 && body.lng <= 180
      ? Number(body.lng.toFixed(6))
      : null;

  if (!name || name.length > 140) {
    return NextResponse.json(
      { error: "A valid restaurant name is required." },
      { status: 400 }
    );
  }

  if (osmId && !/^(node|way|relation)\/\d+$/.test(osmId)) {
    return NextResponse.json(
      { error: "Invalid OpenStreetMap identifier." },
      { status: 400 }
    );
  }

  // 1. Check existing by osm_id
  if (osmId) {
    const { data: existingByOsm } = await supabase
      .from("places")
      .select("id, name, area, city, lat, lng, cuisine, osm_id")
      .eq("osm_id", osmId)
      .maybeSingle();

    if (existingByOsm) {
      return NextResponse.json({ place: existingByOsm, imported: false });
    }
  }

  // 2. Check existing by normalized name + city
  const { data: existingByName } = await supabase
    .from("places")
    .select("id, name, area, city, lat, lng, cuisine, osm_id")
    .ilike("name", name)
    .ilike("city", city)
    .limit(1)
    .maybeSingle();

  if (existingByName) {
    return NextResponse.json({ place: existingByName, imported: false });
  }

  // 3. Insert new place
  const { data: inserted, error: insertError } = await supabase
    .from("places")
    .insert({
      name,
      area,
      city,
      lat,
      lng,
      cuisine,
      osm_id: osmId || null,
      created_by: user.id,
    })
    .select("id, name, area, city, lat, lng, cuisine, osm_id")
    .single();

  if (insertError) {
    // Handle concurrent duplicate import race gracefully
    if (insertError.code === "23505" && osmId) {
      const { data: retry } = await supabase
        .from("places")
        .select("id, name, area, city, lat, lng, cuisine, osm_id")
        .eq("osm_id", osmId)
        .maybeSingle();
      if (retry) {
        return NextResponse.json({ place: retry, imported: false });
      }
    }
    return NextResponse.json(
      { error: insertError.message || "Could not import place." },
      { status: 500 }
    );
  }

  return NextResponse.json({ place: inserted, imported: true }, { status: 201 });
}
