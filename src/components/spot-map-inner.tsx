"use client";

import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect, useRef } from "react";

function createPinIcon() {
  return L.divIcon({
    className: "slateline-pin-icon",
    html: `<svg width="28" height="36" viewBox="0 0 28 36" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M14 1C6.82 1 1 6.82 1 14c0 9.75 13 21 13 21s13-11.25 13-21C27 6.82 21.18 1 14 1Z" fill="#b45309" stroke="#ffffff" stroke-width="2"/>
      <circle cx="14" cy="14" r="4.5" fill="#ffffff"/>
    </svg>`,
    iconSize: [28, 36],
    iconAnchor: [14, 36],
  });
}

type SpotMapInnerProps = {
  lat: number;
  lng: number;
  label: string;
};

export function SpotMapInner({ lat, lng, label }: SpotMapInnerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || mapRef.current) return;

    const map = L.map(container, {
      center: [lat, lng],
      zoom: 16,
      scrollWheelZoom: false,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map);

    L.marker([lat, lng], {
      icon: createPinIcon(),
      title: label,
      alt: label,
    }).addTo(map);

    mapRef.current = map;

    const timer = window.setTimeout(() => {
      map.invalidateSize();
    }, 100);

    return () => {
      window.clearTimeout(timer);
      map.remove();
      mapRef.current = null;
    };
  }, [lat, lng, label]);

  return (
    <div className="slateline-leaflet h-56 w-full overflow-hidden rounded-xl border border-border sm:h-64">
      <div
        ref={containerRef}
        className="h-full w-full"
        aria-label={`Map showing ${label}`}
      />
    </div>
  );
}
