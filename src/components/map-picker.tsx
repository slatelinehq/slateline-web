"use client";

import dynamic from "next/dynamic";
import type { MapCoords } from "@/components/map-picker-inner";

const DynamicMapPicker = dynamic(
  () =>
    import("@/components/map-picker-inner").then((mod) => mod.MapPickerInner),
  {
    ssr: false,
    loading: () => (
      <div
        className="flex h-60 w-full items-center justify-center rounded-xl border border-border bg-surface-muted text-xs text-muted sm:h-72"
        aria-label="Loading map picker"
      >
        Loading map...
      </div>
    ),
  }
);

export type { MapCoords };

export function MapPicker({
  value,
  onChange,
}: {
  value: MapCoords;
  onChange: (coords: MapCoords) => void;
}) {
  return <DynamicMapPicker value={value} onChange={onChange} />;
}
