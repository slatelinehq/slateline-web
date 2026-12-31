#!/usr/bin/env node
/**
 * Bulk OpenStreetMap Overpass API importer for Bengaluru, Hyderabad & Visakhapatnam.
 *
 * Fetches all mapped real food spots (restaurant, cafe, fast_food, bakery, ice_cream, food_court)
 * with non-empty names, normalizes osm_id / area / city / cuisine, and deduplicates cleanly.
 *
 * Usage:
 *   # Generate idempotent SQL chunks (safe when no service-role key is set locally):
 *   node scripts/import-osm-cities.mjs --sql-out ./tmp-osm-sql
 *
 *   # Or upsert directly using a service-role key in your shell env (never commit keys!):
 *   SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... node scripts/import-osm-cities.mjs
 */

import fs from "node:fs";
import path from "node:path";

const OVERPASS_ENDPOINTS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
];

const CITIES = [
  {
    name: "Bengaluru",
    // Greater Bengaluru Urban bounding box (south,west,north,east)
    bbox: "12.834,77.460,13.140,77.784",
  },
  {
    name: "Hyderabad",
    // Greater Hyderabad bounding box
    bbox: "17.285,78.285,17.560,78.625",
  },
  {
    name: "Visakhapatnam",
    // Visakhapatnam (Vizag) metro bounding box
    bbox: "17.640,83.140,17.850,83.420",
  },
];

const AMENITIES = "restaurant|cafe|fast_food|bakery|ice_cream|food_court";

function formatCuisine(tags) {
  if (tags.cuisine) {
    const cleaned = String(tags.cuisine)
      .split(/[;,]/)
      .map((s) => s.replace(/_/g, " ").trim())
      .filter(Boolean)
      .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
      .slice(0, 3)
      .join(", ");
    if (cleaned) return cleaned;
  }
  const amenity = tags.amenity;
  if (amenity === "cafe") return "Cafe";
  if (amenity === "bakery") return "Bakery";
  if (amenity === "ice_cream") return "Ice Cream";
  if (amenity === "fast_food") return "Fast Food";
  if (amenity === "food_court") return "Food Court";
  return null;
}

function sqlEscape(value) {
  if (value === null || value === undefined || value === "") return "null";
  return `'${String(value).replace(/'/g, "''")}'`;
}

async function fetchCityFromOverpass(city) {
  const query = `[out:json][timeout:60];
(
  node["amenity"~"^(${AMENITIES})$"]["name"](${city.bbox});
  way["amenity"~"^(${AMENITIES})$"]["name"](${city.bbox});
);
out center tags;`;

  let lastErr;
  for (const endpoint of OVERPASS_ENDPOINTS) {
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          "User-Agent": "Slateline/1.0 (slatelinehq@gmail.com)",
        },
        body: `data=${encodeURIComponent(query)}`,
      });
      if (!res.ok) {
        lastErr = new Error(`${endpoint} returned HTTP ${res.status}`);
        continue;
      }
      const data = await res.json();
      const elements = Array.isArray(data.elements) ? data.elements : [];
      const seenOsm = new Set();
      const seenNameArea = new Set();
      const rows = [];

      for (const el of elements) {
        const tags = el.tags || {};
        const name = String(tags.name || "").trim();
        if (!name || name.length < 2 || name.length > 120) continue;

        const lat = Number(el.lat ?? el.center?.lat);
        const lng = Number(el.lon ?? el.center?.lon);
        if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue;

        const osmId = `${el.type}/${el.id}`;
        if (seenOsm.has(osmId)) continue;
        seenOsm.add(osmId);

        const rawArea =
          tags["addr:suburb"] ||
          tags["addr:neighbourhood"] ||
          tags["addr:locality"] ||
          tags["addr:district"] ||
          tags["addr:street"] ||
          null;
        const area = rawArea ? String(rawArea).trim().slice(0, 80) : null;

        const dedupKey = `${name.toLowerCase()}::${(area || "").toLowerCase()}`;
        if (seenNameArea.has(dedupKey)) continue;
        seenNameArea.add(dedupKey);

        rows.push({
          osm_id: osmId,
          name,
          area,
          city: city.name,
          lat: Number(lat.toFixed(6)),
          lng: Number(lng.toFixed(6)),
          cuisine: formatCuisine(tags),
        });
      }

      console.log(`Fetched ${city.name}: ${rows.length} unique spots (from ${elements.length} OSM elements)`);
      return rows;
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr || new Error(`Failed to fetch ${city.name}`);
}

function buildSqlChunk(rows) {
  const values = rows
    .map(
      (r) =>
        `(${sqlEscape(r.osm_id)}, ${sqlEscape(r.name)}, ${sqlEscape(r.area)}, ${sqlEscape(r.city)}, ${r.lat}, ${r.lng}, ${sqlEscape(r.cuisine)})`
    )
    .join(",\n");

  return `insert into public.places (osm_id, name, area, city, lat, lng, cuisine, created_by)
select v.osm_id, v.name, v.area, v.city, v.lat::double precision, v.lng::double precision, v.cuisine, null
from (values
${values}
) as v(osm_id, name, area, city, lat, lng, cuisine)
where not exists (
  select 1 from public.places p
  where p.osm_id = v.osm_id
     or (lower(p.name) = lower(v.name) and lower(p.city) = lower(v.city))
)
on conflict (osm_id) where osm_id is not null do nothing;`;
}

async function upsertDirectly(rows, url, serviceKey) {
  const chunkSize = 500;
  let total = 0;
  for (let i = 0; i < rows.length; i += chunkSize) {
    const chunk = rows.slice(i, i + chunkSize).map((r) => ({ ...r, created_by: null }));
    const res = await fetch(`${url}/rest/v1/places?on_conflict=osm_id`, {
      method: "POST",
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        "Content-Type": "application/json",
        Prefer: "resolution=ignore-duplicates,return=minimal",
      },
      body: JSON.stringify(chunk),
    });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Upsert failed HTTP ${res.status}: ${text}`);
    }
    total += chunk.length;
    console.log(`  Upserted ${total}/${rows.length}`);
  }
}

async function main() {
  const args = process.argv.slice(2);
  const sqlOutIdx = args.indexOf("--sql-out");
  const sqlOutDir = sqlOutIdx !== -1 ? args[sqlOutIdx + 1] : null;
  const maxPerCityIdx = args.indexOf("--limit");
  const maxPerCity = maxPerCityIdx !== -1 ? Number(args[maxPerCityIdx + 1]) : 0;

  const allRows = [];
  for (const city of CITIES) {
    let rows = await fetchCityFromOverpass(city);
    if (maxPerCity > 0) rows = rows.slice(0, maxPerCity);
    allRows.push(...rows);
  }

  console.log(`Total unique places fetched: ${allRows.length}`);

  if (sqlOutDir) {
    fs.mkdirSync(sqlOutDir, { recursive: true });
    const chunkSize = 400;
    let fileIdx = 1;
    for (let i = 0; i < allRows.length; i += chunkSize) {
      const chunk = allRows.slice(i, i + chunkSize);
      const outFile = path.join(sqlOutDir, `chunk_${String(fileIdx).padStart(2, "0")}.sql`);
      fs.writeFileSync(outFile, buildSqlChunk(chunk), "utf8");
      fileIdx += 1;
    }
    console.log(`Wrote ${fileIdx - 1} SQL chunk files to ${sqlOutDir}`);
    return;
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceKey) {
    console.log("Pass --sql-out <dir> or set SUPABASE_URL & SUPABASE_SERVICE_ROLE_KEY to upsert directly.");
    return;
  }
  await upsertDirectly(allRows, supabaseUrl, serviceKey);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
