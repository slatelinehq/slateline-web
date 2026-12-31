"use client";

import {
  AlertCircle,
  Calendar,
  Camera,
  Check,
  Globe,
  Loader2,
  MapPin,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { HorizontalPillRail } from "@/components/horizontal-pill-rail";
import { MapPicker, type MapCoords } from "@/components/map-picker";
import { StarRatingInput } from "@/components/star-rating-input";
import { VegIndicator } from "@/components/veg-indicator";
import { getSuggestedMenuForCuisine } from "@/lib/cuisine-menus";
import {
  normalizeCityAlias,
  normalizeSearchQueryWithCityAliases,
  type ExternalPlaceResult,
} from "@/lib/external-places";
import {
  compressDishImage,
  formatBytesKb,
  type CompressedImageResult,
} from "@/lib/image-compression";
import { createClient } from "@/lib/supabase/client";
import {
  extractDishPhotoPath,
  FOOD_TAG_PRESETS,
  formatInr,
  formatLoggedDate,
  getTodayIsoDate,
  isValidHalfStarRating,
  MAX_FOOD_TAGS,
  normalizeTagSlug,
} from "@/lib/validators";

export type SelectableSpot = {
  id: string;
  name: string;
  area: string | null;
  city: string;
  cuisine?: string | null;
};

export type EditableDishEntry = {
  id: string;
  rating: number;
  review: string;
  logged_date: string;
  is_revisit?: boolean;
  dish_name: string;
  price_inr: number | null;
  photo_url: string | null;
  tags: string[];
  place: SelectableSpot | null;
};

type SpotMenuItem = {
  id: string;
  name: string;
  category: string;
  price_inr: number | null;
  is_veg: boolean | null;
  is_signature: boolean;
};

type LogDishFormProps = {
  userId: string;
  username?: string | null;
  defaultCity: string;
  initialSpot: SelectableSpot | null;
  initialDishName?: string;
  initialPrice?: string;
  initialWishlistId?: string | null;
  initialWhenPast?: boolean;
  initialRevisit?: boolean;
  editEntry?: EditableDishEntry | null;
};

type DatePresetMode = "today" | "yesterday" | "week" | "past";

const DIARY_MONTHS = [
  { value: 1, label: "Jan" },
  { value: 2, label: "Feb" },
  { value: 3, label: "Mar" },
  { value: 4, label: "Apr" },
  { value: 5, label: "May" },
  { value: 6, label: "Jun" },
  { value: 7, label: "Jul" },
  { value: 8, label: "Aug" },
  { value: 9, label: "Sep" },
  { value: 10, label: "Oct" },
  { value: 11, label: "Nov" },
  { value: 12, label: "Dec" },
] as const;

function getRelativeIsoDate(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

function parseIsoParts(iso: string): {
  year: number;
  month: number;
  day: number;
} {
  const parts = iso.split("-").map((n) => Number.parseInt(n, 10));
  if (parts.length === 3 && parts.every((n) => Number.isFinite(n))) {
    return { year: parts[0], month: parts[1], day: parts[2] };
  }
  const now = new Date();
  return {
    year: now.getFullYear(),
    month: now.getMonth() + 1,
    day: now.getDate(),
  };
}

function formatIsoParts(year: number, month: number, day: number): string {
  return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function LogDishForm({
  userId,
  username = null,
  defaultCity,
  initialSpot,
  initialDishName = "",
  initialPrice = "",
  initialWishlistId = null,
  initialWhenPast = false,
  initialRevisit = false,
  editEntry = null,
}: LogDishFormProps) {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const isEditing = Boolean(editEntry);
  const todayIso = useMemo(() => getTodayIsoDate(), []);
  const yesterdayIso = useMemo(() => getRelativeIsoDate(1), []);
  const earlierThisWeekIso = useMemo(() => getRelativeIsoDate(3), []);
  const todayParts = useMemo(() => parseIsoParts(todayIso), [todayIso]);

  const initialDate = editEntry?.logged_date ?? todayIso;
  const initialDateMode: DatePresetMode = editEntry
    ? initialDate === todayIso
      ? "today"
      : initialDate === yesterdayIso
        ? "yesterday"
        : initialDate === earlierThisWeekIso
          ? "week"
          : "past"
    : initialWhenPast
      ? "past"
      : "today";

  // Spot selection / creation
  const [selectedSpot, setSelectedSpot] = useState<SelectableSpot | null>(
    initialSpot
  );
  const [addingNewSpot, setAddingNewSpot] = useState(false);
  const [spotQuery, setSpotQuery] = useState("");
  const [spotResults, setSpotResults] = useState<SelectableSpot[]>([]);
  const [searchingSpots, setSearchingSpots] = useState(false);
  const [spotInputFocused, setSpotInputFocused] = useState(false);

  const [newSpotName, setNewSpotName] = useState("");
  const [newSpotArea, setNewSpotArea] = useState("");
  const [newSpotCity, setNewSpotCity] = useState(defaultCity || "Hyderabad");
  const [newSpotCoords, setNewSpotCoords] = useState<MapCoords>(null);

  // Live OpenStreetMap search fallback state
  const [osmResults, setOsmResults] = useState<ExternalPlaceResult[]>([]);
  const [searchingOsm, setSearchingOsm] = useState(false);
  const [osmSearchedQuery, setOsmSearchedQuery] = useState("");
  const [importingOsmId, setImportingOsmId] = useState<string | null>(null);

  // Menu picker state for selected spot
  const [menuItems, setMenuItems] = useState<SpotMenuItem[]>([]);
  const [loadingMenu, setLoadingMenu] = useState(false);
  const [menuFilter, setMenuFilter] = useState("");
  const [selectedMenuCategory, setSelectedMenuCategory] = useState("All");
  const [addToSpotMenu, setAddToSpotMenu] = useState(!isEditing);
  const [matchedWishlistId, setMatchedWishlistId] = useState<string | null>(
    initialWishlistId
  );
  const [removeFromWishlist, setRemoveFromWishlist] = useState(true);

  // Dish details
  const [dishName, setDishName] = useState(initialDishName);
  const [rating, setRating] = useState(editEntry?.rating ?? 4.0);
  const [priceInr, setPriceInr] = useState(initialPrice);
  const [dateMode, setDateMode] = useState<DatePresetMode>(initialDateMode);
  const [loggedDate, setLoggedDate] = useState(initialDate);
  const [review, setReview] = useState(editEntry?.review ?? "");
  const [tags, setTags] = useState<string[]>(editEntry?.tags ?? []);
  const [customTagInput, setCustomTagInput] = useState("");

  // Repeat visit notice & explicit revisit flag
  const [previousLogDate, setPreviousLogDate] = useState<string | null>(null);
  const [isRevisit, setIsRevisit] = useState<boolean>(
    Boolean(editEntry?.is_revisit ?? initialRevisit)
  );
  const revisitTouchedRef = useRef<boolean>(
    Boolean(editEntry) || initialRevisit
  );

  // Photo compression & existing photo state
  const [existingPhotoUrl, setExistingPhotoUrl] = useState<string | null>(
    editEntry?.photo_url ?? null
  );
  const [compressing, setCompressing] = useState(false);
  const [compressedPhoto, setCompressedPhoto] =
    useState<CompressedImageResult | null>(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);

  // Submit state
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (photoPreviewUrl) {
        URL.revokeObjectURL(photoPreviewUrl);
      }
    };
  }, [photoPreviewUrl]);

  // Live debounced spot search (supports city aliases & multi-word queries like "Kebarbiq Bangalore")
  useEffect(() => {
    if (addingNewSpot || selectedSpot) return;

    const trimmed = spotQuery.trim();
    const { fullQuery, cityHint, tokens } =
      normalizeSearchQueryWithCityAliases(trimmed);

    let cancelled = false;
    const timer = window.setTimeout(async () => {
      setSearchingSpots(true);
      try {
        let query = supabase
          .from("places")
          .select("id, name, area, city, cuisine")
          .order("name", { ascending: true })
          .limit(fullQuery ? 20 : 12);

        if (fullQuery.length > 0) {
          const primaryToken = tokens[0] || fullQuery;
          query = query.or(
            `name.ilike.%${primaryToken}%,area.ilike.%${primaryToken}%,city.ilike.%${primaryToken}%`
          );
          if (
            cityHint &&
            tokens.length > 0 &&
            tokens[0].toLowerCase() !== cityHint.toLowerCase()
          ) {
            query = query.ilike("city", cityHint);
          }
        } else {
          query = query.eq(
            "city",
            normalizeCityAlias(defaultCity || "Hyderabad")
          );
        }

        const { data } = await query;
        if (!cancelled) {
          const rows = data ?? [];
          if (fullQuery.length > 0) {
            const needle = (tokens[0] || fullQuery).toLowerCase();
            rows.sort((a, b) => {
              const aName = a.name.toLowerCase();
              const bName = b.name.toLowerCase();
              const aExact = aName === needle ? 0 : aName.startsWith(needle) ? 1 : 2;
              const bExact = bName === needle ? 0 : bName.startsWith(needle) ? 1 : 2;
              if (aExact !== bExact) return aExact - bExact;
              return aName.localeCompare(bName);
            });
          }
          setSpotResults(rows);
        }
      } finally {
        if (!cancelled) {
          setSearchingSpots(false);
        }
      }
    }, fullQuery ? 180 : 0);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [spotQuery, addingNewSpot, selectedSpot, supabase, defaultCity, spotInputFocused]);

  // Load menu items when a spot is selected
  useEffect(() => {
    if (!selectedSpot || addingNewSpot) {
      return;
    }

    let cancelled = false;
    async function loadMenu() {
      setLoadingMenu(true);
      try {
        const { data } = await supabase
          .from("menu_items")
          .select("id, name, category, price_inr, is_veg, is_signature")
          .eq("place_id", selectedSpot!.id)
          .order("is_signature", { ascending: false })
          .order("name", { ascending: true });

        if (!cancelled) {
          setMenuItems(data ?? []);
          setSelectedMenuCategory("All");
          setMenuFilter("");
        }
      } finally {
        if (!cancelled) {
          setLoadingMenu(false);
        }
      }
    }

    loadMenu();
    return () => {
      cancelled = true;
    };
  }, [selectedSpot, addingNewSpot, supabase]);

  // Detect repeat visits (same user + same place_id + normalized dish_name)
  useEffect(() => {
    if (!selectedSpot || addingNewSpot || !dishName.trim()) {
      return;
    }

    let cancelled = false;
    const timer = window.setTimeout(async () => {
      try {
        const needle = dishName.trim().toLowerCase();
        const { data } = await supabase
          .from("food_entries")
          .select(
            "entry_id, dish_name, entries!inner ( id, user_id, logged_date, mode )"
          )
          .eq("place_id", selectedSpot.id)
          .eq("entries.user_id", userId)
          .eq("entries.mode", "food");

        if (cancelled) return;
        let latestDate: string | null = null;
        for (const row of data ?? []) {
          if (editEntry && row.entry_id === editEntry.id) continue;
          if (row.dish_name.trim().toLowerCase() !== needle) continue;
          const entry = Array.isArray(row.entries) ? row.entries[0] : row.entries;
          if (entry && (!latestDate || entry.logged_date > latestDate)) {
            latestDate = entry.logged_date;
          }
        }
        setPreviousLogDate(latestDate);
        if (latestDate && !revisitTouchedRef.current) {
          setIsRevisit(true);
        }
      } catch {
        // Non-fatal
      }
    }, 250);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [selectedSpot, addingNewSpot, dishName, userId, supabase, editEntry]);

  // Detect if the selected spot/dish already exists in the user's Want to Try list
  useEffect(() => {
    if (isEditing || initialWishlistId) return;
    if (!selectedSpot || addingNewSpot) return;

    let cancelled = false;
    const timer = window.setTimeout(async () => {
      try {
        const { data } = await supabase
          .from("wishlist_items")
          .select("id, dish_name")
          .eq("user_id", userId)
          .eq("place_id", selectedSpot.id);

        if (cancelled) return;
        const needle = dishName.trim().toLowerCase();
        const dishMatch = needle
          ? (data ?? []).find(
              (r) => (r.dish_name?.trim().toLowerCase() ?? "") === needle
            )
          : null;
        const spotMatch = (data ?? []).find((r) => !r.dish_name);
        setMatchedWishlistId(dishMatch?.id ?? spotMatch?.id ?? null);
      } catch {
        // Non-fatal
      }
    }, 200);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [
    selectedSpot,
    addingNewSpot,
    dishName,
    userId,
    supabase,
    initialWishlistId,
    isEditing,
  ]);

  const menuCategories = useMemo(() => {
    const set = new Set<string>();
    for (const item of menuItems) set.add(item.category);
    return ["All", ...Array.from(set)];
  }, [menuItems]);

  const filteredMenuItems = useMemo(() => {
    const needle = menuFilter.trim().toLowerCase();
    return menuItems.filter((item) => {
      if (
        selectedMenuCategory !== "All" &&
        item.category !== selectedMenuCategory
      ) {
        return false;
      }
      if (needle && !item.name.toLowerCase().includes(needle)) {
        return false;
      }
      return true;
    });
  }, [menuItems, menuFilter, selectedMenuCategory]);

  const dishMatchesMenu = useMemo(() => {
    const normalized = dishName.trim().toLowerCase();
    if (!normalized) return true;
    return menuItems.some((item) => item.name.trim().toLowerCase() === normalized);
  }, [dishName, menuItems]);

  async function handleSearchOsm(rawQuery?: string) {
    const q = (rawQuery ?? spotQuery).trim();
    if (q.length < 2) return;
    setSearchingOsm(true);
    setOsmSearchedQuery(q);
    try {
      const { fullQuery, cityHint } = normalizeSearchQueryWithCityAliases(q);
      const params = new URLSearchParams({ q: fullQuery || q });
      const resolvedCity = cityHint || normalizeCityAlias(defaultCity);
      if (resolvedCity) params.set("city", resolvedCity);
      const res = await fetch(
        `/api/places/search-external?${params.toString()}`
      );
      if (!res.ok) {
        setOsmResults([]);
        return;
      }
      const json = (await res.json()) as { results?: ExternalPlaceResult[] };
      setOsmResults(json.results ?? []);
    } catch {
      setOsmResults([]);
    } finally {
      setSearchingOsm(false);
    }
  }

  async function handleImportAndSelect(item: ExternalPlaceResult) {
    setErrorMessage(null);
    setImportingOsmId(item.osm_id);
    try {
      const res = await fetch("/api/places/import-external", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(item),
      });
      const json = (await res.json()) as {
        place?: SelectableSpot;
        error?: string;
      };
      if (!res.ok || !json.place) {
        setErrorMessage(json.error || "Could not import this restaurant.");
        return;
      }
      setSelectedSpot(json.place);
      setOsmResults([]);
      setOsmSearchedQuery("");
    } catch {
      setErrorMessage("Network error while importing restaurant.");
    } finally {
      setImportingOsmId(null);
    }
  }

  function toggleTag(rawTag: string) {
    const slug = normalizeTagSlug(rawTag);
    if (!slug) return;
    setTags((prev) => {
      if (prev.includes(slug)) return prev.filter((item) => item !== slug);
      if (prev.length >= MAX_FOOD_TAGS) return prev;
      return [...prev, slug];
    });
  }

  function handleAddCustomTag() {
    const slug = normalizeTagSlug(customTagInput);
    if (!slug) return;
    if (tags.includes(slug)) {
      setCustomTagInput("");
      return;
    }
    if (tags.length >= MAX_FOOD_TAGS) {
      setErrorMessage(`You can add up to ${MAX_FOOD_TAGS} tags.`);
      return;
    }
    setTags((prev) => [...prev, slug]);
    setCustomTagInput("");
    setErrorMessage(null);
  }

  function handleCustomTagKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault();
      handleAddCustomTag();
    }
  }

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setErrorMessage(null);
    setCompressing(true);

    try {
      const result = await compressDishImage(file);
      if (photoPreviewUrl) URL.revokeObjectURL(photoPreviewUrl);
      setCompressedPhoto(result);
      setPhotoPreviewUrl(URL.createObjectURL(result.file));
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Failed to process image."
      );
      if (fileInputRef.current) fileInputRef.current.value = "";
    } finally {
      setCompressing(false);
    }
  }

  function handleRemovePhoto() {
    if (photoPreviewUrl) URL.revokeObjectURL(photoPreviewUrl);
    setCompressedPhoto(null);
    setPhotoPreviewUrl(null);
    setExistingPhotoUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function handleDatePresetSelect(mode: DatePresetMode) {
    setDateMode(mode);
    setErrorMessage(null);
    if (mode === "today") setLoggedDate(todayIso);
    else if (mode === "yesterday") setLoggedDate(yesterdayIso);
    else if (mode === "week") setLoggedDate(earlierThisWeekIso);
  }

  function handlePastPartChange(
    part: "year" | "month" | "day",
    nextValue: number
  ) {
    const current = parseIsoParts(loggedDate);
    let year = part === "year" ? nextValue : current.year;
    let month = part === "month" ? nextValue : current.month;
    let day = part === "day" ? nextValue : current.day;

    if (year > todayParts.year) year = todayParts.year;
    if (year === todayParts.year && month > todayParts.month) {
      month = todayParts.month;
    }
    const maxDayForMonth =
      year === todayParts.year && month === todayParts.month
        ? todayParts.day
        : getDaysInMonth(year, month);
    if (day > maxDayForMonth) day = maxDayForMonth;
    if (day < 1) day = 1;

    setLoggedDate(formatIsoParts(year, month, day));
    setErrorMessage(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    const cleanDishName = dishName.trim();
    if (!cleanDishName) {
      setErrorMessage("Dish name is required.");
      return;
    }
    if (cleanDishName.length > 120) {
      setErrorMessage("Dish name must be 120 characters or fewer.");
      return;
    }
    if (!isValidHalfStarRating(rating)) {
      setErrorMessage("Please choose a rating between 0.5 and 5.0 stars.");
      return;
    }

    let parsedPrice: number | null = null;
    if (priceInr.trim() !== "") {
      const num = Number(priceInr.trim());
      if (!Number.isInteger(num) || num < 0) {
        setErrorMessage("Price must be a whole number (0 or higher).");
        return;
      }
      parsedPrice = num;
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(loggedDate)) {
      setErrorMessage("Please choose a valid date.");
      return;
    }
    if (loggedDate > todayIso) {
      setErrorMessage("Date eaten cannot be in the future.");
      return;
    }

    const cleanReview = review.trim();
    if (cleanReview.length > 500) {
      setErrorMessage("Review note must be 500 characters or fewer.");
      return;
    }

    if (!addingNewSpot && !selectedSpot) {
      setErrorMessage("Select an existing spot or add a new spot.");
      return;
    }
    if (addingNewSpot && !newSpotName.trim()) {
      setErrorMessage("Enter a name for the new spot or street stall.");
      return;
    }

    setSaving(true);
    let uploadedStoragePath: string | null = null;
    let createdEntryId: string | null = null;

    try {
      const previousPhotoUrl = editEntry?.photo_url ?? null;
      let photoUrl: string | null = existingPhotoUrl;

      if (compressedPhoto) {
        const ext = compressedPhoto.mimeType === "image/webp" ? "webp" : "jpg";
        const storagePath = `${userId}/${crypto.randomUUID()}.${ext}`;

        const { error: uploadError } = await supabase.storage
          .from("dish-photos")
          .upload(storagePath, compressedPhoto.file, {
            contentType: compressedPhoto.mimeType,
            upsert: false,
          });

        if (uploadError) {
          throw new Error(`Photo upload failed: ${uploadError.message}`);
        }

        uploadedStoragePath = storagePath;
        const { data: publicUrlData } = supabase.storage
          .from("dish-photos")
          .getPublicUrl(storagePath);
        photoUrl = publicUrlData.publicUrl;
      }

      let placeId = selectedSpot?.id ?? null;
      if (addingNewSpot) {
        const { data: newPlace, error: placeError } = await supabase
          .from("places")
          .insert({
            name: newSpotName.trim(),
            area: newSpotArea.trim() || null,
            city: newSpotCity.trim() || defaultCity || "Hyderabad",
            lat: newSpotCoords?.lat ?? null,
            lng: newSpotCoords?.lng ?? null,
            created_by: userId,
          })
          .select("id")
          .single();

        if (placeError || !newPlace) {
          throw new Error(
            placeError?.message || "Could not create the new spot."
          );
        }
        placeId = newPlace.id;
      }

      if (!placeId) {
        throw new Error("Please select or create a spot before saving.");
      }

      if (isEditing && editEntry) {
        const { error: updateEntryError } = await supabase
          .from("entries")
          .update({
            rating,
            review: cleanReview || null,
            logged_date: loggedDate,
            is_revisit: isRevisit,
          })
          .eq("id", editEntry.id)
          .eq("user_id", userId);

        if (updateEntryError) {
          throw new Error(updateEntryError.message);
        }

        const { error: updateFoodError } = await supabase
          .from("food_entries")
          .update({
            place_id: placeId,
            dish_name: cleanDishName,
            price_inr: parsedPrice,
            photo_url: photoUrl,
            tags,
          })
          .eq("entry_id", editEntry.id);

        if (updateFoodError) {
          throw new Error(updateFoodError.message);
        }

        // Remove old photo from storage if replaced or removed
        if (previousPhotoUrl && previousPhotoUrl !== photoUrl) {
          const oldPath = extractDishPhotoPath(previousPhotoUrl, userId);
          if (oldPath) {
            await supabase.storage.from("dish-photos").remove([oldPath]);
          }
        }

        uploadedStoragePath = null;
        router.refresh();
        router.push(username ? `/u/${username}?tab=diary` : "/diary");
        return;
      }

      const { data: entry, error: entryError } = await supabase
        .from("entries")
        .insert({
          user_id: userId,
          mode: "food",
          rating,
          review: cleanReview || null,
          logged_date: loggedDate,
          is_revisit: isRevisit,
        })
        .select("id")
        .single();

      if (entryError || !entry) {
        throw new Error(entryError?.message || "Could not save diary entry.");
      }
      createdEntryId = entry.id;

      const { error: foodError } = await supabase.from("food_entries").insert({
        entry_id: entry.id,
        place_id: placeId,
        dish_name: cleanDishName,
        price_inr: parsedPrice,
        photo_url: photoUrl,
        tags,
      });

      if (foodError) {
        throw new Error(foodError.message);
      }

      // Optionally add new dish to the spot's menu (ignore duplicate conflicts)
      if (!isEditing && !dishMatchesMenu && addToSpotMenu) {
        const { error: menuError } = await supabase.from("menu_items").insert({
          place_id: placeId,
          name: cleanDishName,
          category: "Popular",
          price_inr: parsedPrice,
          is_veg: null,
          is_signature: false,
          created_by: userId,
        });
        if (menuError && menuError.code !== "23505") {
          // Non-fatal: the dish log itself already succeeded
        }
      }

      // Auto-remove matching item from Want to Try wishlist if checked
      if (matchedWishlistId && removeFromWishlist) {
        await supabase
          .from("wishlist_items")
          .delete()
          .eq("id", matchedWishlistId)
          .eq("user_id", userId);
      }

      createdEntryId = null;
      uploadedStoragePath = null;

      router.refresh();
      router.push(`/spot/${placeId}?logged=1`);
    } catch (err) {
      if (createdEntryId) {
        await supabase.from("entries").delete().eq("id", createdEntryId);
      }
      if (uploadedStoragePath) {
        await supabase.storage
          .from("dish-photos")
          .remove([uploadedStoragePath]);
      }

      setErrorMessage(
        err instanceof Error ? err.message : "Could not save this dish log."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 rounded-2xl border border-border bg-surface p-5 sm:p-8"
      noValidate
    >
      <div className="space-y-1 border-b border-border pb-4">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          {isEditing ? "Edit dish log" : "Log a dish"}
        </h1>
        <p className="text-sm text-muted">
          {isEditing
            ? "Update the date, rating, spot, review, tags, or photo."
            : "Pick an existing spot and menu item, or add a new stall in seconds."}
        </p>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-danger-border bg-danger-bg px-3.5 py-3 text-sm text-danger"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="break-words">{errorMessage}</span>
        </div>
      )}

      {/* 1. Spot selection or creation */}
      <section className="space-y-3" aria-label="Spot selection">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="text-sm font-semibold text-foreground">
            Spot / Stall <span className="text-danger">*</span>
          </label>
          <button
            type="button"
            onClick={() => {
              setAddingNewSpot((prev) => {
                const next = !prev;
                if (next) {
                  setMenuItems([]);
                  setSelectedMenuCategory("All");
                  setMenuFilter("");
                }
                return next;
              });
              setErrorMessage(null);
            }}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-border bg-background px-3 text-xs font-medium text-foreground transition-colors hover:border-border-strong sm:min-h-8"
          >
            {addingNewSpot ? (
              <>
                <Search className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
                Search existing spots
              </>
            ) : (
              <>
                <Plus className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                Add new spot / street stall
              </>
            )}
          </button>
        </div>

        {!addingNewSpot ? (
          selectedSpot ? (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-accent/30 bg-accent-soft px-4 py-3">
              <div className="min-w-0">
                <p className="flex items-center gap-1.5 text-sm font-semibold text-accent-soft-fg">
                  <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{selectedSpot.name}</span>
                </p>
                <p className="mt-0.5 truncate text-xs text-accent-soft-fg/80">
                  {[selectedSpot.area, selectedSpot.city]
                    .filter(Boolean)
                    .join(", ")}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedSpot(null);
                  setMenuItems([]);
                  setSelectedMenuCategory("All");
                  setMenuFilter("");
                  setPreviousLogDate(null);
                }}
                aria-label="Change selected spot"
                className="inline-flex min-h-11 shrink-0 items-center gap-1 rounded-full border border-accent/30 bg-surface px-3 text-xs font-medium text-foreground transition-colors hover:border-border-strong sm:min-h-8"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                Change
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              <div className="flex min-h-11 items-center gap-2 rounded-xl border border-border-strong bg-background px-3.5 focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/20">
                <Search
                  className="h-4 w-4 shrink-0 text-muted"
                  aria-hidden="true"
                />
                <input
                  id="log-spot-search"
                  name="spot_search"
                  type="search"
                  value={spotQuery}
                  onFocus={() => setSpotInputFocused(true)}
                  onChange={(event) => setSpotQuery(event.target.value)}
                  placeholder="Search restaurant, tiffin centre, or area..."
                  aria-label="Search spots"
                  className="min-h-11 w-full bg-transparent text-sm text-foreground placeholder:text-muted focus:outline-none"
                />
              </div>

              {searchingSpots ? (
                <p className="text-xs text-muted">Loading spots...</p>
              ) : spotResults.length > 0 ? (
                <div className="space-y-1.5">
                  {!spotQuery.trim() && (
                    <p className="text-[11px] font-medium uppercase tracking-wide text-muted">
                      Existing spots in {defaultCity || "Hyderabad"}
                    </p>
                  )}
                  <ul className="max-h-60 divide-y divide-border overflow-y-auto rounded-xl border border-border bg-background">
                    {spotResults.map((spot) => (
                      <li key={spot.id}>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedSpot(spot);
                            setErrorMessage(null);
                          }}
                          className="flex min-h-11 w-full items-center justify-between gap-3 px-4 py-2.5 text-left transition-colors hover:bg-surface-muted"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-foreground">
                              {spot.name}
                            </p>
                            <p className="truncate text-xs text-muted">
                              {[spot.area, spot.city].filter(Boolean).join(", ")}
                            </p>
                          </div>
                          <span className="shrink-0 text-xs font-medium text-accent">
                            Select
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <div className="rounded-xl border border-border bg-surface-muted px-4 py-3 text-xs text-muted">
                  No matching spots in our local catalog.{" "}
                  <button
                    type="button"
                    onClick={() => {
                      setNewSpotName(spotQuery.trim());
                      setAddingNewSpot(true);
                    }}
                    className="font-semibold text-accent underline underline-offset-2"
                  >
                    Add &ldquo;{spotQuery.trim() || "a new spot"}&rdquo; manually
                  </button>
                </div>
              )}

              {/* Live OpenStreetMap lookup */}
              {spotQuery.trim().length >= 2 && (
                <div className="space-y-2 rounded-xl border border-border bg-background p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs text-muted">
                      <Globe className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                      Can&apos;t find it above?
                    </span>
                    <button
                      type="button"
                      disabled={searchingOsm}
                      onClick={() => handleSearchOsm()}
                      className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-border bg-surface px-3 text-xs font-medium text-foreground transition-colors hover:border-accent hover:text-accent disabled:opacity-60 sm:min-h-8"
                    >
                      {searchingOsm ? (
                        <Loader2
                          className="h-3.5 w-3.5 animate-spin"
                          aria-hidden="true"
                        />
                      ) : (
                        <Search className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      {searchingOsm
                        ? "Searching online..."
                        : "Search OpenStreetMap"}
                    </button>
                  </div>

                  {osmResults.length > 0 && (
                    <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface">
                      {osmResults.map((item) => {
                        const isImporting = importingOsmId === item.osm_id;
                        return (
                          <li key={item.osm_id}>
                            <button
                              type="button"
                              disabled={Boolean(importingOsmId)}
                              onClick={() => handleImportAndSelect(item)}
                              className="flex min-h-11 w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left transition-colors hover:bg-surface-muted disabled:opacity-60"
                            >
                              <div className="min-w-0">
                                <p className="truncate text-sm font-medium text-foreground">
                                  {item.name}
                                </p>
                                <p className="truncate text-xs text-muted">
                                  {[item.area, item.city]
                                    .filter(Boolean)
                                    .join(", ")}
                                  {item.cuisine ? ` · ${item.cuisine}` : ""}
                                </p>
                              </div>
                              <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-accent">
                                {isImporting && (
                                  <Loader2
                                    className="h-3 w-3 animate-spin"
                                    aria-hidden="true"
                                  />
                                )}
                                {isImporting ? "Adding..." : "Import & select"}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}

                  {!searchingOsm &&
                    osmSearchedQuery &&
                    osmResults.length === 0 && (
                      <p className="text-xs text-muted">
                        No online results for &ldquo;{osmSearchedQuery}&rdquo;.
                        Use &ldquo;Add new spot / street stall&rdquo; to drop a
                        map pin.
                      </p>
                    )}
                </div>
              )}
            </div>
          )
        ) : (
          <div className="space-y-4 rounded-xl border border-border bg-background p-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <label
                  htmlFor="new-spot-name"
                  className="block text-xs font-medium text-foreground"
                >
                  Spot Name <span className="text-danger">*</span>
                </label>
                <input
                  id="new-spot-name"
                  type="text"
                  maxLength={100}
                  value={newSpotName}
                  onChange={(event) => setNewSpotName(event.target.value)}
                  placeholder="Shah Ghouse, Ram Ki Bandi..."
                  className="block min-h-11 w-full rounded-xl border border-border-strong bg-surface px-3.5 text-sm text-foreground placeholder:text-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="new-spot-area"
                  className="block text-xs font-medium text-foreground"
                >
                  Area / Locality
                </label>
                <input
                  id="new-spot-area"
                  type="text"
                  maxLength={80}
                  value={newSpotArea}
                  onChange={(event) => setNewSpotArea(event.target.value)}
                  placeholder="Tolichowki, Nampally..."
                  className="block min-h-11 w-full rounded-xl border border-border-strong bg-surface px-3.5 text-sm text-foreground placeholder:text-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="new-spot-city"
                  className="block text-xs font-medium text-foreground"
                >
                  City
                </label>
                <input
                  id="new-spot-city"
                  type="text"
                  maxLength={60}
                  value={newSpotCity}
                  onChange={(event) => setNewSpotCity(event.target.value)}
                  placeholder="Hyderabad"
                  className="block min-h-11 w-full rounded-xl border border-border-strong bg-surface px-3.5 text-sm text-foreground placeholder:text-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                />
              </div>
            </div>

            <div className="space-y-2 border-t border-border pt-3">
              <p className="text-xs font-medium text-foreground">
                Optional Map Pin
              </p>
              <MapPicker value={newSpotCoords} onChange={setNewSpotCoords} />
            </div>
          </div>
        )}
      </section>

      {/* Pick from menu (when existing spot selected) */}
      {selectedSpot && !addingNewSpot && (loadingMenu || menuItems.length > 0) && (
        <section
          aria-label="Pick from menu"
          className="space-y-3 rounded-xl border border-border bg-background p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">
              Pick from {selectedSpot.name}&apos;s menu ({menuItems.length})
            </p>
            {menuItems.length > 4 && (
              <input
                id="log-menu-filter"
                name="menu_filter"
                type="search"
                value={menuFilter}
                onChange={(event) => setMenuFilter(event.target.value)}
                placeholder="Filter menu..."
                aria-label="Filter menu items"
                className="min-h-11 w-full rounded-lg border border-border bg-surface px-3 text-xs text-foreground placeholder:text-muted focus:border-accent focus:outline-none sm:min-h-8 sm:w-44"
              />
            )}
          </div>

          {menuCategories.length > 2 && (
            <HorizontalPillRail
              fadeSurface="background"
              innerClassName="gap-1.5"
            >
              {menuCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={selectedMenuCategory === cat}
                  onClick={() => setSelectedMenuCategory(cat)}
                  className={`inline-flex min-h-11 shrink-0 items-center rounded-full border px-3 text-[11px] font-medium whitespace-nowrap transition-colors sm:min-h-7 ${
                    selectedMenuCategory === cat
                      ? "border-accent/40 bg-accent-soft text-accent-soft-fg"
                      : "border-border bg-surface text-muted hover:text-foreground"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </HorizontalPillRail>
          )}

          {loadingMenu ? (
            <p className="text-xs text-muted">Loading menu...</p>
          ) : (
            <div className="flex max-h-48 flex-wrap gap-1.5 overflow-y-auto">
              {filteredMenuItems.map((item) => {
                const isSelected =
                  dishName.trim().toLowerCase() ===
                  item.name.trim().toLowerCase();
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setDishName(item.name);
                      setPriceInr(
                        item.price_inr !== null ? String(item.price_inr) : ""
                      );
                    }}
                    className={`inline-flex min-h-11 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors sm:min-h-8 ${
                      isSelected
                        ? "border-accent bg-accent-soft text-accent-soft-fg"
                        : "border-border bg-surface text-foreground hover:border-border-strong"
                    }`}
                  >
                    <VegIndicator isVeg={item.is_veg} />
                    <span>{item.name}</span>
                    {item.price_inr !== null && (
                      <span className="text-muted">
                        {formatInr(item.price_inr)}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Cuisine-based quick-pick suggestions when spot has no saved menu yet */}
      {selectedSpot &&
        !addingNewSpot &&
        !loadingMenu &&
        menuItems.length === 0 &&
        (() => {
          const suggested = getSuggestedMenuForCuisine(
            selectedSpot.cuisine,
            selectedSpot.name
          );
          return (
            <section
              aria-label="Suggested dishes"
              className="space-y-3 rounded-xl border border-border bg-background p-4"
            >
              <div className="space-y-0.5">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                  Suggested dishes for {suggested.label}
                </p>
                <p className="text-[11px] text-muted">
                  No menu saved yet for {selectedSpot.name}. Tap a quick-pick
                  dish below to fill it in and help build this menu.
                </p>
              </div>
              <div className="flex max-h-44 flex-wrap gap-1.5 overflow-y-auto">
                {suggested.items.map((item) => {
                  const isSelected =
                    dishName.trim().toLowerCase() ===
                    item.name.trim().toLowerCase();
                  return (
                    <button
                      key={`suggested-${item.name}`}
                      type="button"
                      onClick={() => {
                        setDishName(item.name);
                        setPriceInr(String(item.price_inr));
                        setAddToSpotMenu(true);
                      }}
                      className={`inline-flex min-h-11 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors sm:min-h-8 ${
                        isSelected
                          ? "border-accent bg-accent-soft text-accent-soft-fg"
                          : "border-border bg-surface text-foreground hover:border-border-strong"
                      }`}
                    >
                      <VegIndicator isVeg={item.is_veg} />
                      <span>{item.name}</span>
                      <span className="text-muted">
                        {formatInr(item.price_inr)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })()}

      {/* 2. Dish name & rating */}
      <div className="grid gap-5">
        <div className="space-y-2">
          <label
            htmlFor="dish-name"
            className="block text-sm font-semibold text-foreground"
          >
            Dish Name <span className="text-danger">*</span>
          </label>
          <input
            id="dish-name"
            name="dish_name"
            type="text"
            required
            maxLength={120}
            value={dishName}
            onChange={(event) => {
              setDishName(event.target.value);
              if (!event.target.value.trim()) setPreviousLogDate(null);
            }}
            placeholder="Mutton Dum Biryani, Ghee Karam Dosa, Irani Chai..."
            className="block min-h-11 w-full rounded-xl border border-border-strong bg-background px-3.5 text-sm text-foreground placeholder:text-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
          />

          {dishName.trim().length > 0 && previousLogDate && (
            <div
              role="status"
              className="flex items-center gap-2 rounded-xl border border-accent/30 bg-accent-soft px-3.5 py-2 text-xs font-medium text-accent-soft-fg"
            >
              <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                You logged this dish here before (
                {formatLoggedDate(previousLogDate)}) — tagged as a{" "}
                <strong>Revisit</strong> in your Diary.
              </span>
            </div>
          )}

          <label className="inline-flex min-h-11 w-fit cursor-pointer items-center gap-2 rounded-xl border border-border bg-background px-3.5 py-2 text-xs font-medium text-foreground transition-colors hover:border-border-strong sm:min-h-9">
            <input
              type="checkbox"
              checked={isRevisit}
              onChange={(event) => {
                revisitTouchedRef.current = true;
                setIsRevisit(event.target.checked);
              }}
              className="h-4 w-4 rounded border-border-strong accent-accent"
            />
            <RotateCcw
              className="h-3.5 w-3.5 shrink-0 text-accent"
              aria-hidden="true"
            />
            <span>I&apos;ve eaten this before (Revisit)</span>
          </label>

          {dishName.trim().length > 0 && !dishMatchesMenu && !isEditing && (
            <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-xs text-muted sm:min-h-7">
              <input
                type="checkbox"
                checked={addToSpotMenu}
                onChange={(event) => setAddToSpotMenu(event.target.checked)}
                className="h-4 w-4 rounded border-border-strong accent-accent"
              />
              <span>Add this dish to the spot&apos;s menu</span>
            </label>
          )}
        </div>

        <div className="space-y-1.5">
          <span className="block text-sm font-semibold text-foreground">
            Rating <span className="text-danger">*</span>
          </span>
          <StarRatingInput value={rating} onChange={setRating} />
        </div>
      </div>

      {/* 3. When did you eat this? & Price */}
      <div className="space-y-4">
        <div className="space-y-2.5 rounded-xl border border-border bg-background p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-foreground">
              <Calendar className="h-4 w-4 text-accent" aria-hidden="true" />
              When did you eat this?
            </span>
            <span className="text-xs text-muted">
              {formatLoggedDate(loggedDate)}
            </span>
          </div>

          <div
            role="group"
            aria-label="Date preset"
            className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap"
          >
            {(
              [
                { id: "today", label: "Today" },
                { id: "yesterday", label: "Yesterday" },
                { id: "week", label: "Earlier this week" },
                { id: "past", label: "Past date" },
              ] as const
            ).map((preset) => {
              const active = dateMode === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleDatePresetSelect(preset.id)}
                  className={`inline-flex min-h-11 items-center justify-center rounded-full border px-3.5 text-xs font-medium whitespace-nowrap transition-colors sm:min-h-8 ${
                    active
                      ? "border-accent/40 bg-accent-soft text-accent-soft-fg"
                      : "border-border bg-surface text-muted hover:border-border-strong hover:text-foreground"
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          {dateMode === "past" && (() => {
            const parts = parseIsoParts(loggedDate);
            const yearOptions = Array.from(
              { length: 10 },
              (_, i) => todayParts.year - i
            );
            const maxMonth =
              parts.year === todayParts.year ? todayParts.month : 12;
            const maxDay =
              parts.year === todayParts.year && parts.month === todayParts.month
                ? todayParts.day
                : getDaysInMonth(parts.year, parts.month);
            const dayOptions = Array.from({ length: maxDay }, (_, i) => i + 1);

            return (
              <div className="space-y-3 border-t border-border pt-3">
                <div className="grid grid-cols-3 gap-2">
                  <select
                    aria-label="Year eaten"
                    value={parts.year}
                    onChange={(e) =>
                      handlePastPartChange("year", Number(e.target.value))
                    }
                    className="min-h-11 rounded-xl border border-border-strong bg-surface px-2.5 text-xs font-medium text-foreground focus:border-accent focus:outline-none sm:min-h-9"
                  >
                    {yearOptions.map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                  <select
                    aria-label="Month eaten"
                    value={parts.month}
                    onChange={(e) =>
                      handlePastPartChange("month", Number(e.target.value))
                    }
                    className="min-h-11 rounded-xl border border-border-strong bg-surface px-2.5 text-xs font-medium text-foreground focus:border-accent focus:outline-none sm:min-h-9"
                  >
                    {DIARY_MONTHS.filter((m) => m.value <= maxMonth).map(
                      (m) => (
                        <option key={m.value} value={m.value}>
                          {m.label}
                        </option>
                      )
                    )}
                  </select>
                  <select
                    aria-label="Day eaten"
                    value={parts.day}
                    onChange={(e) =>
                      handlePastPartChange("day", Number(e.target.value))
                    }
                    className="min-h-11 rounded-xl border border-border-strong bg-surface px-2.5 text-xs font-medium text-foreground focus:border-accent focus:outline-none sm:min-h-9"
                  >
                    {dayOptions.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <input
                    id="logged-date"
                    name="logged_date"
                    type="date"
                    required
                    max={todayIso}
                    value={loggedDate}
                    onChange={(event) => {
                      setLoggedDate(event.target.value);
                      setErrorMessage(null);
                    }}
                    className="block min-h-11 w-full rounded-xl border border-border-strong bg-surface px-3.5 text-xs text-foreground focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 sm:min-h-9 sm:w-auto"
                  />
                  <p className="text-xs font-medium text-accent-soft-fg">
                    {isEditing
                      ? `Updating Diary date to ${formatLoggedDate(loggedDate)}`
                      : `Adding to your Diary under ${formatLoggedDate(loggedDate)}`}
                  </p>
                </div>
              </div>
            );
          })()}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="price-inr"
            className="block text-sm font-medium text-foreground"
          >
            Price in ₹ <span className="text-xs text-muted">(optional)</span>
          </label>
          <input
            id="price-inr"
            name="price_inr"
            type="number"
            inputMode="numeric"
            min={0}
            step={1}
            value={priceInr}
            onChange={(event) => setPriceInr(event.target.value)}
            placeholder="280"
            className="block min-h-11 w-full rounded-xl border border-border-strong bg-background px-3.5 text-sm text-foreground placeholder:text-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
          />
        </div>
      </div>

      {/* 4. Review note */}
      <div className="space-y-1.5">
        <label
          htmlFor="review"
          className="block text-sm font-medium text-foreground"
        >
          Short Note <span className="text-xs text-muted">(optional)</span>
        </label>
        <textarea
          id="review"
          name="review"
          rows={3}
          maxLength={500}
          value={review}
          onChange={(event) => setReview(event.target.value)}
          placeholder="Crispy edges, balanced spice, worth coming back early for..."
          className="block w-full rounded-xl border border-border-strong bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
        />
        <p className="text-right text-xs text-muted">{review.length}/500</p>
      </div>

      {/* 5. Tags */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-medium text-foreground">
            Tags{" "}
            <span className="text-xs text-muted">(up to {MAX_FOOD_TAGS})</span>
          </span>
          <span className="text-xs text-muted">
            {tags.length}/{MAX_FOOD_TAGS}
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {FOOD_TAG_PRESETS.map((preset) => {
            const active = tags.includes(preset);
            const disabled = !active && tags.length >= MAX_FOOD_TAGS;
            return (
              <button
                key={preset}
                type="button"
                onClick={() => toggleTag(preset)}
                disabled={disabled}
                aria-pressed={active}
                className={`inline-flex min-h-11 items-center gap-1 rounded-full border px-3 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 sm:min-h-8 ${
                  active
                    ? "border-accent/40 bg-accent-soft text-accent-soft-fg"
                    : "border-border bg-background text-muted hover:border-border-strong hover:text-foreground"
                }`}
              >
                {active && <Check className="h-3 w-3" aria-hidden="true" />}
                #{preset}
              </button>
            );
          })}
        </div>

        {tags.some((t) => !(FOOD_TAG_PRESETS as readonly string[]).includes(t)) && (
          <div className="flex flex-wrap gap-1.5">
            {tags
              .filter(
                (t) => !(FOOD_TAG_PRESETS as readonly string[]).includes(t)
              )
              .map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleTag(tag)}
                  aria-label={`Remove tag ${tag}`}
                  className="inline-flex min-h-11 items-center gap-1 rounded-full border border-accent/40 bg-accent-soft px-3 text-xs font-medium text-accent-soft-fg sm:min-h-8"
                >
                  #{tag}
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              ))}
          </div>
        )}

        <div className="flex gap-2">
          <input
            id="log-custom-tag"
            name="custom_tag"
            type="text"
            value={customTagInput}
            onChange={(event) => setCustomTagInput(event.target.value)}
            onKeyDown={handleCustomTagKeyDown}
            disabled={tags.length >= MAX_FOOD_TAGS}
            placeholder="Add custom tag (e.g. midnight-snack)"
            aria-label="Custom tag"
            className="block min-h-11 min-w-0 flex-1 rounded-xl border border-border-strong bg-background px-3.5 text-sm text-foreground placeholder:text-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 disabled:opacity-60"
          />
          <button
            type="button"
            onClick={handleAddCustomTag}
            disabled={tags.length >= MAX_FOOD_TAGS || !customTagInput.trim()}
            className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl border border-border bg-surface-muted px-4 text-sm font-medium text-foreground transition-colors hover:border-border-strong disabled:opacity-50"
          >
            Add
          </button>
        </div>
      </div>

      {/* 6. Dish photo with compression */}
      <div className="space-y-2.5">
        <span className="block text-sm font-medium text-foreground">
          Dish Photo <span className="text-xs text-muted">(optional)</span>
        </span>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="sr-only"
          id="dish-photo-input"
        />

        {photoPreviewUrl && compressedPhoto ? (
          <div className="space-y-2.5 rounded-xl border border-border bg-background p-3">
            <div className="aspect-[16/10] w-full overflow-hidden rounded-lg border border-border bg-surface-muted">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photoPreviewUrl}
                alt="Compressed dish preview"
                className="h-full w-full object-cover"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
                <span className="rounded-full border border-success-border bg-success-bg px-2.5 py-0.5 font-medium text-success">
                  {formatBytesKb(compressedPhoto.compressedBytes)}
                </span>
                <span>
                  from {formatBytesKb(compressedPhoto.originalBytes)} ·{" "}
                  {compressedPhoto.width}×{compressedPhoto.height}{" "}
                  {compressedPhoto.mimeType === "image/webp" ? "WebP" : "JPEG"}
                </span>
              </div>

              <button
                type="button"
                onClick={handleRemovePhoto}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-danger-border bg-danger-bg px-3 text-xs font-medium text-danger sm:min-h-8"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Remove
              </button>
            </div>
          </div>
        ) : existingPhotoUrl ? (
          <div className="space-y-2.5 rounded-xl border border-border bg-background p-3">
            <div className="aspect-[16/10] w-full overflow-hidden rounded-lg border border-border bg-surface-muted">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={existingPhotoUrl}
                alt="Current dish photo"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="dish-photo-input"
                className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-surface px-3 text-xs font-medium text-foreground hover:border-border-strong sm:min-h-8"
              >
                <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                Replace photo
              </label>
              <button
                type="button"
                onClick={handleRemovePhoto}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-danger-border bg-danger-bg px-3 text-xs font-medium text-danger sm:min-h-8"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Remove
              </button>
            </div>
          </div>
        ) : (
          <label
            htmlFor="dish-photo-input"
            className="flex min-h-24 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-border-strong bg-background px-4 py-6 text-center transition-colors hover:border-accent hover:bg-surface-muted"
          >
            {compressing ? (
              <>
                <Loader2
                  className="h-5 w-5 animate-spin text-accent"
                  aria-hidden="true"
                />
                <span className="text-xs font-medium text-foreground">
                  Compressing photo...
                </span>
              </>
            ) : (
              <>
                <Camera className="h-5 w-5 text-muted" aria-hidden="true" />
                <span className="text-sm font-medium text-foreground">
                  Tap to add a dish photo
                </span>
                <span className="text-xs text-muted">
                  Auto-resized to 1200px &amp; compressed under 220 KB
                </span>
              </>
            )}
          </label>
        )}
      </div>

      {matchedWishlistId && !isEditing && (
        <label className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-xl border border-accent/30 bg-accent-soft px-4 py-2.5 text-xs font-medium text-accent-soft-fg">
          <input
            type="checkbox"
            checked={removeFromWishlist}
            onChange={(event) => setRemoveFromWishlist(event.target.checked)}
            className="h-4 w-4 rounded border-accent accent-accent"
          />
          <span>Remove from my Want to Try list after logging</span>
        </label>
      )}

      <div className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-end">
        <button
          type="button"
          onClick={() => router.back()}
          disabled={saving}
          className="inline-flex min-h-11 items-center justify-center rounded-full border border-border bg-background px-5 text-sm font-medium text-foreground transition-colors hover:border-border-strong disabled:opacity-60"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving || compressing}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-accent px-6 text-sm font-medium text-accent-fg transition-colors hover:bg-accent-hover disabled:opacity-60"
        >
          {saving && (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          )}
          {saving
            ? isEditing
              ? "Saving changes..."
              : "Saving dish..."
            : isEditing
              ? "Save changes"
              : "Save dish log"}
        </button>
      </div>
    </form>
  );
}
