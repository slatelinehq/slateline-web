"use client";

import { ExternalLink, MapPin } from "lucide-react";
import dynamic from "next/dynamic";

const DynamicSpotMap = dynamic(
  () => import("@/components/spot-map-inner").then((mod) => mod.SpotMapInner),
  {
    ssr: false,
    loading: () => (
      <div
        className="flex h-56 w-full items-center justify-center rounded-xl border border-border bg-surface-muted text-xs text-muted sm:h-64"
        aria-label="Loading spot map"
      >
        Loading map...
      </div>
    ),
  }
);

type SpotMapProps = {
  lat: number;
  lng: number;
  name: string;
};

export function SpotMap({ lat, lng, name }: SpotMapProps) {
  const osmUrl = `https://www.openstreetmap.org/?mlat=${encodeURIComponent(
    lat
  )}&mlon=${encodeURIComponent(lng)}#map=17/${encodeURIComponent(
    lat
  )}/${encodeURIComponent(lng)}`;

  return (
    <div className="space-y-3 rounded-2xl border border-border bg-surface p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-medium text-foreground">
          <MapPin className="h-4 w-4 text-accent" aria-hidden="true" />
          <span>Location pin</span>
        </div>
        <a
          href={osmUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-border bg-background px-3.5 text-xs font-medium text-foreground transition-colors hover:border-border-strong sm:min-h-8"
        >
          Open in Maps
          <ExternalLink className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
        </a>
      </div>

      <DynamicSpotMap lat={lat} lng={lng} label={name} />

      <p className="font-mono text-xs text-muted">
        {lat.toFixed(5)}, {lng.toFixed(5)}
      </p>
    </div>
  );
}
