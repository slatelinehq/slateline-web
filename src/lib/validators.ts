export const USERNAME_REGEX = /^[a-z0-9_]{3,30}$/;

export function validateUsername(raw: string): {
  value: string;
  error: string | null;
} {
  const value = raw.trim().toLowerCase();

  if (!value) {
    return { value, error: "Username is required." };
  }
  if (value.length < 3) {
    return { value, error: "Username must be at least 3 characters." };
  }
  if (value.length > 30) {
    return { value, error: "Username must be 30 characters or fewer." };
  }
  if (!USERNAME_REGEX.test(value)) {
    return {
      value,
      error: "Use only lowercase letters, numbers, and underscores.",
    };
  }
  return { value, error: null };
}

export function sanitizeNextPath(
  nextParam: string | null | undefined,
  fallback = "/"
): string {
  if (!nextParam) return fallback;
  if (!nextParam.startsWith("/") || nextParam.startsWith("//")) {
    return fallback;
  }
  // Reject control chars or backslash tricks
  if (nextParam.includes("\\") || /[\r\n]/.test(nextParam)) {
    return fallback;
  }
  return nextParam;
}

export function formatLoggedDate(isoDate: string): string {
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(parsed);
}

export function formatInr(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isValidUuid(value: string | null | undefined): boolean {
  if (!value) return false;
  return UUID_REGEX.test(value.trim());
}

export const FOOD_TAG_PRESETS = [
  "biryani",
  "street-food",
  "tiffin",
  "chai",
  "cafe",
  "shawarma",
  "south-indian",
  "dessert",
] as const;

export const MAX_FOOD_TAGS = 5;

export function normalizeTagSlug(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 24);
}

export function isValidHalfStarRating(value: number): boolean {
  if (!Number.isFinite(value)) return false;
  if (value < 0.5 || value > 5.0) return false;
  return Math.round(value * 10) % 5 === 0;
}

export function getTodayIsoDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function extractDishPhotoPath(
  photoUrl: string | null | undefined,
  userId: string
): string | null {
  if (!photoUrl) return null;
  const marker = "/storage/v1/object/public/dish-photos/";
  const idx = photoUrl.indexOf(marker);
  if (idx === -1) return null;
  const rawPath = photoUrl.slice(idx + marker.length).split("?")[0];
  let decoded = rawPath;
  try {
    decoded = decodeURIComponent(rawPath);
  } catch {
    return null;
  }
  if (!decoded.startsWith(`${userId}/`)) {
    return null;
  }
  return decoded;
}

export function formatPriceRange(prices: number[]): string | null {
  const valid = prices.filter((p) => Number.isFinite(p) && p >= 0);
  if (valid.length === 0) return null;
  const min = Math.min(...valid);
  const max = Math.max(...valid);
  if (min === max) return formatInr(min);
  return `${formatInr(min)}–${formatInr(max)}`;
}

export const MENU_CATEGORIES = [
  "Popular",
  "Biryani",
  "Tiffins",
  "Chai & Bakery",
  "Shawarma & Kebabs",
  "Street Food",
  "Starters",
  "Mains",
  "Breads & Sides",
  "Desserts",
  "Beverages",
] as const;

export function slugifyListTitle(raw: string): string {
  const base = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 64);
  return base || "food-list";
}
