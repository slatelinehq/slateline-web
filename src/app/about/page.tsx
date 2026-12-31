import { Camera, Database, Globe, Map, Users } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { EDITORIAL_PHOTO_CREDITS } from "@/lib/editorial-images";

export const metadata: Metadata = {
  title: "About & Data Sources",
  description:
    "How Slateline works and where our maps, restaurant catalog, menus, and reviews come from.",
};

export default function AboutPage() {
  return (
    <article className="mx-auto w-full max-w-3xl space-y-10">
      <header className="space-y-3 border-b border-border pb-6">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">
          About Slateline
        </h1>
        <p className="text-base leading-relaxed text-muted">
          Slateline is a clean, dish-level social food diary built for India.
          Instead of rating an entire restaurant with one vague score, Slateline
          lets you track specific dishes you&apos;ve eaten, browse real menus,
          build ranked lists, and see what your friends actually recommend
          ordering.
        </p>
      </header>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold tracking-tight text-foreground">
          How Dish-Level Logging Works
        </h2>
        <p className="text-sm leading-relaxed text-muted sm:text-base">
          Great spots often have one unforgettable dish and ten average ones. On
          every spot page, Slateline aggregates logs by normalized dish name so
          you can quickly see average ratings, price ranges in ₹, tags, photos,
          and notes from friends before you order.
        </p>
      </section>

      <section id="data-sources" className="scroll-mt-24 space-y-5">
        <div className="space-y-1">
          <h2 className="text-xl font-semibold tracking-tight text-foreground">
            Where Slateline Gets Its Information
          </h2>
          <p className="text-sm text-muted">
            We believe in clear, honest attribution for every map tile, menu
            item, and review displayed on Slateline.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2 rounded-2xl border border-border bg-surface p-5">
            <Map className="h-5 w-5 text-accent" aria-hidden="true" />
            <h3 className="text-sm font-semibold text-foreground">
              Maps &amp; Geographic Coordinates
            </h3>
            <p className="text-xs leading-relaxed text-muted">
              Map tiles and spot pin coordinates are powered by{" "}
              <a
                href="https://www.openstreetmap.org/copyright"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-foreground underline underline-offset-2 hover:text-accent"
              >
                OpenStreetMap contributors
              </a>{" "}
              under the Open Database License (ODbL) and rendered via Leaflet.
            </p>
          </div>

          <div className="space-y-2 rounded-2xl border border-border bg-surface p-5">
            <Globe className="h-5 w-5 text-accent" aria-hidden="true" />
            <h3 className="text-sm font-semibold text-foreground">
              Live Online Restaurant Search
            </h3>
            <p className="text-xs leading-relaxed text-muted">
              On-demand online restaurant lookups use the public{" "}
              <a
                href="https://photon.komoot.io/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-foreground underline underline-offset-2 hover:text-accent"
              >
                Photon by Komoot
              </a>{" "}
              API with{" "}
              <a
                href="https://nominatim.org/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-foreground underline underline-offset-2 hover:text-accent"
              >
                OpenStreetMap Nominatim
              </a>{" "}
              as a fallback.
            </p>
          </div>

          <div className="space-y-2 rounded-2xl border border-border bg-surface p-5">
            <Database className="h-5 w-5 text-accent" aria-hidden="true" />
            <h3 className="text-sm font-semibold text-foreground">
              Curated Pan-India Starter Catalog
            </h3>
            <p className="text-xs leading-relaxed text-muted">
              Our starter catalog covers 82 iconic places and 1,017 menu items
              across Hyderabad, Bengaluru, Mumbai, Delhi NCR, Chennai, Kolkata,
              Pune, and Jaipur. Prices and availability are indicative starting
              values and may vary at the restaurant.
            </p>
          </div>

          <div className="space-y-2 rounded-2xl border border-border bg-surface p-5">
            <Users className="h-5 w-5 text-accent" aria-hidden="true" />
            <h3 className="text-sm font-semibold text-foreground">
              Community Contributions
            </h3>
            <p className="text-xs leading-relaxed text-muted">
              Unlisted street stalls, menu additions and price updates, dish
              photos, half-star ratings, written reviews, likes, and ranked
              lists are contributed directly by Slateline members.
            </p>
          </div>
          <div className="space-y-2 rounded-2xl border border-border bg-surface p-5 sm:col-span-2">
            <Camera className="h-5 w-5 text-accent" aria-hidden="true" />
            <h3 className="text-sm font-semibold text-foreground">
              Editorial Food Photography &amp; Member Photos
            </h3>
            <p className="text-xs leading-relaxed text-muted">
              Starter city guides, spot covers, and showcase curator entries use{" "}
              {EDITORIAL_PHOTO_CREDITS.length} locally optimized, open-licensed
              editorial food photographs sourced from Wikimedia Commons under
              Creative Commons licenses (including{" "}
              {EDITORIAL_PHOTO_CREDITS.slice(0, 4)
                .map((c) => c.label)
                .join(", ")}
              , and more). Member dish logs display real photos uploaded by the
              Slateline community.
            </p>
          </div>
        </div>
      </section>

      <div className="flex flex-wrap gap-3 border-t border-border pt-6">
        <Link
          href="/explore"
          className="inline-flex min-h-11 items-center rounded-full bg-accent px-5 text-sm font-medium text-accent-fg hover:bg-accent-hover sm:min-h-9"
        >
          Explore spots &amp; menus
        </Link>
        <Link
          href="/community"
          className="inline-flex min-h-11 items-center rounded-full border border-border bg-surface px-5 text-sm font-medium text-foreground hover:border-border-strong sm:min-h-9"
        >
          Browse community
        </Link>
      </div>
    </article>
  );
}
