"use client";

import { AlertCircle, CheckCircle2, Loader2, Plus, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, type FormEvent } from "react";
import {
  MAX_BULK_MENU_LINES,
  parseBulkMenuLines,
} from "@/lib/external-places";
import { createClient } from "@/lib/supabase/client";
import { MENU_CATEGORIES } from "@/lib/validators";

type AddMenuItemFormProps = {
  placeId: string;
  currentUserId: string | null;
};

type FormMode = "single" | "bulk";

export function AddMenuItemForm({
  placeId,
  currentUserId,
}: AddMenuItemFormProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<FormMode>("single");

  const [name, setName] = useState("");
  const [bulkText, setBulkText] = useState("");
  const [category, setCategory] = useState<string>("Popular");
  const [price, setPrice] = useState("");
  const [vegChoice, setVegChoice] = useState<"unknown" | "veg" | "nonveg">(
    "unknown"
  );

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const parsedBulk = useMemo(() => parseBulkMenuLines(bulkText), [bulkText]);

  if (!currentUserId) {
    return (
      <Link
        href={`/login?next=${encodeURIComponent(`/spot/${placeId}`)}`}
        className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-border bg-background px-3.5 text-xs font-medium text-muted transition-colors hover:border-border-strong hover:text-foreground sm:min-h-8"
      >
        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
        Sign in to add menu items
      </Link>
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    const isVeg =
      vegChoice === "veg" ? true : vegChoice === "nonveg" ? false : null;

    const supabase = createClient();

    if (mode === "single") {
      const cleanName = name.trim();
      if (!cleanName) {
        setError("Enter a dish name.");
        return;
      }
      if (cleanName.length > 100) {
        setError("Dish name must be 100 characters or fewer.");
        return;
      }

      let parsedPrice: number | null = null;
      if (price.trim() !== "") {
        const num = Number(price.trim());
        if (!Number.isInteger(num) || num < 0) {
          setError("Price must be a whole number (0 or higher).");
          return;
        }
        parsedPrice = num;
      }

      setSaving(true);
      try {
        const { error: insertError } = await supabase
          .from("menu_items")
          .insert({
            place_id: placeId,
            name: cleanName,
            category,
            price_inr: parsedPrice,
            is_veg: isVeg,
            is_signature: false,
            created_by: currentUserId,
          });

        if (insertError) {
          if (insertError.code === "23505") {
            setError(`"${cleanName}" is already on this spot's menu.`);
          } else {
            setError(insertError.message);
          }
          return;
        }

        setName("");
        setPrice("");
        setVegChoice("unknown");
        setSuccess(`Added "${cleanName}" to the menu.`);
        setOpen(false);
        router.refresh();
      } finally {
        setSaving(false);
      }
      return;
    }

    // Bulk paste mode
    if (parsedBulk.length === 0) {
      setError(
        "Paste at least one dish (e.g., Masala Dosa - 90 or Filter Coffee)."
      );
      return;
    }

    setSaving(true);
    try {
      const { data: existingRows } = await supabase
        .from("menu_items")
        .select("name")
        .eq("place_id", placeId);

      const existingSet = new Set(
        (existingRows ?? []).map((row) => row.name.trim().toLowerCase())
      );

      const toInsert = parsedBulk.filter(
        (item) => !existingSet.has(item.name.trim().toLowerCase())
      );
      const skippedCount = parsedBulk.length - toInsert.length;

      let addedCount = 0;
      if (toInsert.length > 0) {
        const { error: bulkError } = await supabase.from("menu_items").insert(
          toInsert.map((item) => ({
            place_id: placeId,
            name: item.name,
            category,
            price_inr: item.price_inr,
            is_veg: isVeg,
            is_signature: false,
            created_by: currentUserId,
          }))
        );

        if (bulkError) {
          // If concurrent duplicate conflict occurred, insert one-by-one ignoring 23505
          if (bulkError.code === "23505") {
            for (const item of toInsert) {
              const { error: singleErr } = await supabase
                .from("menu_items")
                .insert({
                  place_id: placeId,
                  name: item.name,
                  category,
                  price_inr: item.price_inr,
                  is_veg: isVeg,
                  is_signature: false,
                  created_by: currentUserId,
                });
              if (!singleErr) addedCount += 1;
            }
          } else {
            setError(bulkError.message);
            return;
          }
        } else {
          addedCount = toInsert.length;
        }
      }

      const finalSkipped = parsedBulk.length - addedCount;
      setBulkText("");
      setSuccess(
        `Added ${addedCount} ${addedCount === 1 ? "item" : "items"}${
          finalSkipped > 0
            ? ` (${finalSkipped} already existed)`
            : skippedCount > 0
              ? ` (${skippedCount} already existed)`
              : ""
        }.`
      );
      setOpen(false);
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-3">
      {!open ? (
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              setOpen(true);
              setSuccess(null);
              setError(null);
            }}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-border bg-background px-3.5 text-xs font-medium text-foreground transition-colors hover:border-border-strong sm:min-h-8"
          >
            <Plus className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            Add / import menu items
          </button>

          {success && (
            <span
              role="status"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-success"
            >
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              {success}
            </span>
          )}
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-xl border border-border bg-background p-4"
          noValidate
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div
              role="tablist"
              aria-label="Menu addition mode"
              className="inline-flex rounded-xl border border-border bg-surface-muted p-0.5"
            >
              {(
                [
                  { id: "single", label: "Single item" },
                  { id: "bulk", label: "Bulk paste" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={mode === tab.id}
                  onClick={() => {
                    setMode(tab.id);
                    setError(null);
                  }}
                  className={`min-h-10 rounded-lg px-3.5 text-xs font-medium transition-colors sm:min-h-8 ${
                    mode === tab.id
                      ? "bg-surface text-foreground ring-1 ring-border"
                      : "text-muted hover:text-foreground"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close add menu item form"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full text-muted hover:text-foreground sm:h-8 sm:w-8"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-danger-border bg-danger-bg px-3 py-2 text-xs text-danger"
            >
              <AlertCircle
                className="mt-0.5 h-3.5 w-3.5 shrink-0"
                aria-hidden="true"
              />
              <span>{error}</span>
            </div>
          )}

          {/* Shared Category & Dietary */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label
                htmlFor="menu-item-category"
                className="block text-xs font-medium text-foreground"
              >
                {mode === "bulk" ? "Default Category" : "Category"}
              </label>
              <select
                id="menu-item-category"
                name="menu_item_category"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className="block min-h-11 w-full rounded-xl border border-border-strong bg-surface px-3 text-sm text-foreground focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
              >
                {MENU_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <span className="block text-xs font-medium text-foreground">
                Dietary
              </span>
              <div className="grid grid-cols-3 gap-1 rounded-xl border border-border bg-surface-muted p-0.5">
                {(
                  [
                    { id: "veg", label: "Veg" },
                    { id: "nonveg", label: "Non-veg" },
                    { id: "unknown", label: "Any" },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={vegChoice === opt.id}
                    onClick={() => setVegChoice(opt.id)}
                    className={`min-h-10 rounded-lg text-[11px] font-medium transition-colors sm:min-h-9 ${
                      vegChoice === opt.id
                        ? "bg-surface text-foreground ring-1 ring-border"
                        : "text-muted hover:text-foreground"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {mode === "single" ? (
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="space-y-1 sm:col-span-2">
                <label
                  htmlFor="menu-item-name"
                  className="block text-xs font-medium text-foreground"
                >
                  Dish Name <span className="text-danger">*</span>
                </label>
                <input
                  id="menu-item-name"
                  name="menu_item_name"
                  type="text"
                  required
                  maxLength={100}
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="e.g., Zafrani Chai"
                  className="block min-h-11 w-full rounded-xl border border-border-strong bg-surface px-3 text-sm text-foreground placeholder:text-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="menu-item-price"
                  className="block text-xs font-medium text-foreground"
                >
                  Price (₹)
                </label>
                <input
                  id="menu-item-price"
                  name="menu_item_price"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  step={1}
                  value={price}
                  onChange={(event) => setPrice(event.target.value)}
                  placeholder="120"
                  className="block min-h-11 w-full rounded-xl border border-border-strong bg-surface px-3 text-sm text-foreground placeholder:text-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                />
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <label
                htmlFor="bulk-menu-textarea"
                className="block text-xs font-medium text-foreground"
              >
                Paste dishes (one per line, up to {MAX_BULK_MENU_LINES})
              </label>
              <textarea
                id="bulk-menu-textarea"
                name="bulk_menu"
                rows={6}
                value={bulkText}
                onChange={(event) => setBulkText(event.target.value)}
                placeholder={`Masala Dosa - 90\nFilter Coffee, 40\nIdli Vada`}
                className="block w-full rounded-xl border border-border-strong bg-surface px-3.5 py-2.5 font-mono text-xs text-foreground placeholder:text-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
              />
              <p className="text-xs text-muted">
                Supports <span className="font-mono">Dish - 90</span>,{" "}
                <span className="font-mono">Dish, 40</span>, or plain dish
                names. Parsed:{" "}
                <span className="font-semibold text-foreground">
                  {parsedBulk.length}
                </span>{" "}
                unique {parsedBulk.length === 1 ? "item" : "items"}.
              </p>
            </div>
          )}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setOpen(false)}
              disabled={saving}
              className="inline-flex min-h-11 items-center rounded-full border border-border bg-surface px-4 text-xs font-medium text-foreground hover:border-border-strong sm:min-h-8"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || (mode === "bulk" && parsedBulk.length === 0)}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-accent px-4 text-xs font-medium text-accent-fg hover:bg-accent-hover disabled:opacity-60 sm:min-h-8"
            >
              {saving && (
                <Loader2
                  className="h-3.5 w-3.5 animate-spin"
                  aria-hidden="true"
                />
              )}
              {mode === "bulk"
                ? `Import ${parsedBulk.length || ""} items`
                : "Save to menu"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
