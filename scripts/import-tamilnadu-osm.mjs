#!/usr/bin/env node
/**
 * Bulk OpenStreetMap Overpass API importer for Tamil Nadu & Puducherry hubs.
 *
 * Usage:
 *   node scripts/import-tamilnadu-osm.mjs --sql-out <dir>
 *   SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... node scripts/import-tamilnadu-osm.mjs
 */

import fs from "node:fs";
import path from "node:path";

const OVERPASS_ENDPOINTS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
  "https://overpass.openstreetmap.ru/api/interpreter",
];

// Compact metro bounding boxes (south,west,north,east)
const TN_CITIES = [
  { name: "Chennai", bbox: "12.880,80.120,13.210,80.330" },
  { name: "Coimbatore", bbox: "10.920,76.870,11.120,77.110" },
  { name: "Madurai", bbox: "9.850,78.040,10.020,78.220" },
  { name: "Tiruchirappalli", bbox: "10.720,78.600,10.900,78.790" },
  { name: "Salem", bbox: "11.580,78.060,11.750,78.240" },
  { name: "Vellore", bbox: "12.850,79.060,13.020,79.220" },
  { name: "Erode", bbox: "11.280,77.660,11.410,77.790" },
  { name: "Tirunelveli", bbox: "8.660,77.650,8.800,77.810" },
  { name: "Thanjavur", bbox: "10.720,79.070,10.840,79.200" },
  { name: "Tiruppur", bbox: "11.040,77.270,11.180,77.410" },
  { name: "Kanchipuram", bbox: "12.780,79.640,12.890,79.770" },
  { name: "Puducherry", bbox: "11.880,79.750,12.010,79.880" },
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

function isGibberishName(name) {
  const trimmed = name.trim();
  if (trimmed.length < 2 || trimmed.length > 100) return true;
  if (/^(restaurant|hotel|cafe|bakery|fast food|food court|tea shop|juice shop|canteen|mess|shop|food|coffee|tea)$/i.test(trimmed)) {
    return true;
  }
  if (/^[\d\s\-_.]+$/.test(trimmed)) return true;
  return false;
}

function sqlEscape(value) {
  if (value === null || value === undefined || value === "") return "null";
  return `'${String(value).replace(/'/g, "''")}'`;
}

async function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function fetchCity(city) {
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
        lastErr = new Error(`${endpoint} HTTP ${res.status}`);
        await sleep(800);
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
        if (isGibberishName(name)) continue;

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

        const dedupKey = `${name.toLowerCase()}::${city.name.toLowerCase()}`;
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
          _richness: (area ? 2 : 0) + (tags.cuisine ? 2 : 0),
        });
      }

      // Sort richest spots (with area + cuisine) first
      rows.sort((a, b) => b._richness - a._richness || a.name.localeCompare(b.name));
      console.log(`Fetched ${city.name}: ${rows.length} unique named spots (from ${elements.length} elements)`);
      return rows;
    } catch (err) {
      lastErr = err;
      await sleep(800);
    }
  }
  throw lastErr || new Error(`Failed ${city.name}`);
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
    const chunk = rows.slice(i, i + chunkSize).map((row) => {
      const rest = { ...row };
      delete rest._richness;
      return { ...rest, created_by: null };
    });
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
      throw new Error(`Upsert HTTP ${res.status}: ${await res.text()}`);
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
  for (const city of TN_CITIES) {
    try {
      let rows = await fetchCity(city);
      if (maxPerCity > 0) rows = rows.slice(0, maxPerCity);
      allRows.push(...rows);
      await sleep(700);
    } catch (err) {
      console.error(`WARN ${city.name} failed: ${err.message}`);
    }
  }

  console.log(`Total unique Tamil Nadu & Puducherry places: ${allRows.length}`);

  if (sqlOutDir) {
    fs.mkdirSync(sqlOutDir, { recursive: true });
    // Keep each chunk ~220-250 rows so every file stays comfortably under 30 KB
    const chunkSize = 240;
    let fileIdx = 1;
    for (let i = 0; i < allRows.length; i += chunkSize) {
      const chunk = allRows.slice(i, i + chunkSize);
      const outFile = path.join(sqlOutDir, `tn_${String(fileIdx).padStart(2, "0")}.sql`);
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
