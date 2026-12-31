export type ExternalPlaceResult = {
  osm_id: string;
  name: string;
  area: string | null;
  city: string;
  lat: number;
  lng: number;
  cuisine: string | null;
};

export type ParsedBulkMenuItem = {
  name: string;
  price_inr: number | null;
};

export const MAJOR_CITIES = [
  "Bengaluru",
  "Hyderabad",
  "Visakhapatnam",
  "Chennai",
  "Coimbatore",
  "Madurai",
  "Tiruchirappalli",
  "Salem",
  "Mumbai",
  "Delhi NCR",
  "Kolkata",
  "Pune",
  "Jaipur",
] as const;

export const CITY_ALIASES: Record<string, string> = {
  bangalore: "Bengaluru",
  blr: "Bengaluru",
  vizag: "Visakhapatnam",
  waltair: "Visakhapatnam",
  visakha: "Visakhapatnam",
  bombay: "Mumbai",
  madras: "Chennai",
  kovai: "Coimbatore",
  trichy: "Tiruchirappalli",
  tiruchi: "Tiruchirappalli",
  pondicherry: "Puducherry",
  pondy: "Puducherry",
  calcutta: "Kolkata",
  poona: "Pune",
  delhi: "Delhi NCR",
  "new delhi": "Delhi NCR",
  hyd: "Hyderabad",
};

export function normalizeCityAlias(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return "";
  const lower = trimmed.toLowerCase();
  return CITY_ALIASES[lower] ?? trimmed;
}

export function normalizeSearchQueryWithCityAliases(raw: string): {
  fullQuery: string;
  cityHint: string | null;
  tokens: string[];
} {
  const cleaned = raw
    .replace(/[%,()\\*]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!cleaned) {
    return { fullQuery: "", cityHint: null, tokens: [] };
  }

  // Exact city alias match (e.g. "Bangalore" -> "Bengaluru")
  const exactAlias = CITY_ALIASES[cleaned.toLowerCase()];
  if (exactAlias) {
    return {
      fullQuery: exactAlias,
      cityHint: exactAlias,
      tokens: [exactAlias],
    };
  }

  // Check multi-word queries like "Kebarbiq Bangalore"
  const rawTokens = cleaned.split(" ").filter(Boolean);
  let cityHint: string | null = null;
  const nonCityTokens: string[] = [];

  for (const token of rawTokens) {
    const alias = CITY_ALIASES[token.toLowerCase()];
    if (alias && !cityHint) {
      cityHint = alias;
    } else if (
      (MAJOR_CITIES as readonly string[]).some(
        (c) => c.toLowerCase() === token.toLowerCase()
      ) &&
      !cityHint
    ) {
      cityHint =
        (MAJOR_CITIES as readonly string[]).find(
          (c) => c.toLowerCase() === token.toLowerCase()
        ) ?? token;
    } else {
      nonCityTokens.push(token);
    }
  }

  const normalizedFull = [
    ...nonCityTokens,
    ...(cityHint ? [cityHint] : []),
  ]
    .join(" ")
    .trim();

  return {
    fullQuery: normalizedFull || cleaned,
    cityHint,
    tokens: nonCityTokens.length > 0 ? nonCityTokens : [cityHint || cleaned],
  };
}

export const MAX_BULK_MENU_LINES = 50;

export function parseBulkMenuLines(rawText: string): ParsedBulkMenuItem[] {
  const lines = rawText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .slice(0, MAX_BULK_MENU_LINES);

  const seen = new Set<string>();
  const parsed: ParsedBulkMenuItem[] = [];

  for (const line of lines) {
    // Strip optional leading bullet/numbering like "1. " or "- "
    const cleaned = line.replace(/^(?:\d+[.)]\s+|[-*•]\s+)/, "").trim();
    if (!cleaned) continue;

    let name = cleaned;
    let price_inr: number | null = null;

    // Match trailing delimiter (" - ", " – ", " — ", ",", "|", ":") followed by optional ₹/Rs and integer
    const match = cleaned.match(
      /^(.*?)\s*(?:[-–—,|:]\s*|\s+)(?:₹|rs\.?|inr)?\s*(\d{1,5})\s*(?:\/-)?$/i
    );

    if (match && match[1].trim().length >= 2) {
      name = match[1].trim().replace(/[-–—,|:]\s*$/, "").trim();
      const num = Number(match[2]);
      if (Number.isInteger(num) && num >= 0 && num <= 99999) {
        price_inr = num;
      }
    }

    if (!name || name.length > 100) continue;

    const key = name.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);

    parsed.push({ name, price_inr });
  }

  return parsed;
}
