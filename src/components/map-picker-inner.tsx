"use client";

import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { LocateFixed, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const HYDERABAD_CENTER: [number, number] = [17.385, 78.4867];
const DEFAULT_ZOOM = 13;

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

export type MapCoords = {
  lat: number;
  lng: number;
} | null;

type MapPickerInnerProps = {
  value: MapCoords;
  onChange: (coords: MapCoords) => void;
};

export function MapPickerInner({ value, onChange }: MapPickerInnerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const onChangeRef = useRef(onChange);
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || mapRef.current) return;

    const initialCenter: [number, number] = value
      ? [value.lat, value.lng]
      : HYDERABAD_CENTER;
    const initialZoom = value ? 16 : DEFAULT_ZOOM;

    const map = L.map(container, {
      center: initialCenter,
      zoom: initialZoom,
      scrollWheelZoom: false,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map);

    const placeMarker = (lat: number, lng: number) => {
      if (markerRef.current) {
        markerRef.current.setLatLng([lat, lng]);
      } else {
        const marker = L.marker([lat, lng], {
          draggable: true,
          icon: createPinIcon(),
        }).addTo(map);

        marker.on("dragend", () => {
          const pos = marker.getLatLng();
          onChangeRef.current({
            lat: Number(pos.lat.toFixed(6)),
            lng: Number(pos.lng.toFixed(6)),
          });
        });

        markerRef.current = marker;
      }
    };

    if (value) {
      placeMarker(value.lat, value.lng);
    }

    map.on("click", (event: L.LeafletMouseEvent) => {
      const lat = Number(event.latlng.lat.toFixed(6));
      const lng = Number(event.latlng.lng.toFixed(6));
      placeMarker(lat, lng);
      setGeoError(null);
      onChangeRef.current({ lat, lng });
    });

    mapRef.current = map;

    // Ensure tiles size correctly after dynamic mount / layout transitions
    const timer = window.setTimeout(() => {
      map.invalidateSize();
    }, 120);

    return () => {
      window.clearTimeout(timer);
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
    // Initial map mount only; subsequent prop updates handled by effect below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (!value) {
      if (markerRef.current) {
        markerRef.current.remove();
        markerRef.current = null;
      }
      return;
    }

    if (markerRef.current) {
      const current = markerRef.current.getLatLng();
      if (
        Math.abs(current.lat - value.lat) > 1e-6 ||
        Math.abs(current.lng - value.lng) > 1e-6
      ) {
        markerRef.current.setLatLng([value.lat, value.lng]);
      }
    } else {
      const marker = L.marker([value.lat, value.lng], {
        draggable: true,
        icon: createPinIcon(),
      }).addTo(map);
      marker.on("dragend", () => {
        const pos = marker.getLatLng();
        onChangeRef.current({
          lat: Number(pos.lat.toFixed(6)),
          lng: Number(pos.lng.toFixed(6)),
        });
      });
      markerRef.current = marker;
    }
  }, [value]);

  function handleUseMyLocation() {
    setGeoError(null);
    if (!navigator.geolocation) {
      setGeoError("Geolocation is not supported by your browser.");
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = Number(position.coords.latitude.toFixed(6));
        const lng = Number(position.coords.longitude.toFixed(6));
        onChange({ lat, lng });
        mapRef.current?.setView([lat, lng], 16, { animate: true });
        setLocating(false);
      },
      () => {
        setGeoError(
          "Location access was denied. Tap directly on the map to drop a pin."
        );
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-muted">
          Tap the map or drag the pin to mark the exact stall or restaurant.
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleUseMyLocation}
            disabled={locating}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-border bg-surface px-3 text-xs font-medium text-foreground transition-colors hover:border-border-strong disabled:opacity-60 sm:min-h-8"
          >
            <LocateFixed className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            {locating ? "Locating..." : "Use my location"}
          </button>

          {value && (
            <button
              type="button"
              onClick={() => {
                setGeoError(null);
                onChange(null);
              }}
              className="inline-flex min-h-11 items-center gap-1 rounded-full border border-border bg-surface px-3 text-xs font-medium text-muted transition-colors hover:border-border-strong hover:text-foreground sm:min-h-8"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              Clear pin
            </button>
          )}
        </div>
      </div>

      {geoError && (
        <p className="rounded-lg border border-danger-border bg-danger-bg px-3 py-2 text-xs text-danger">
          {geoError}
        </p>
      )}

      <div className="slateline-leaflet h-60 w-full overflow-hidden rounded-xl border border-border sm:h-72">
        <div ref={containerRef} className="h-full w-full" />
      </div>

      {value && (
        <p className="font-mono text-xs text-muted">
          Pinned: {value.lat.toFixed(5)}, {value.lng.toFixed(5)}
        </p>
      )}
    </div>
  );
}
