import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms",
  description: "Terms of use for Slateline.",
};

export default function TermsPage() {
  return (
    <article className="mx-auto w-full max-w-3xl space-y-6">
      <header className="space-y-2 border-b border-border pb-6">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">
          Terms of Use
        </h1>
        <p className="text-xs text-muted">Last updated: December 31, 2026</p>
      </header>

      <section className="space-y-2 text-sm leading-relaxed text-muted">
        <h2 className="text-base font-semibold text-foreground">
          Community Content
        </h2>
        <p>
          You are responsible for the dish reviews, ratings, menu items, spots,
          and photos you post on Slateline. Do not upload unlawful, abusive, or
          misleading content, or photos you do not have permission to share.
        </p>
      </section>

      <section className="space-y-2 text-sm leading-relaxed text-muted">
        <h2 className="text-base font-semibold text-foreground">
          Menu Prices &amp; Third-Party Maps
        </h2>
        <p>
          Starter menus and community-submitted prices are indicative only and
          may differ from current restaurant pricing. Map tiles and external
          restaurant search data are provided via OpenStreetMap (ODbL) and
          Photon by Komoot without warranty of completeness.
        </p>
      </section>

      <section className="space-y-2 text-sm leading-relaxed text-muted">
        <h2 className="text-base font-semibold text-foreground">
          Account &amp; Availability
        </h2>
        <p>
          You may update or remove your own logs, lists, and profile details at
          any time. For account removal or feedback, reach out at{" "}
          <a
            href="mailto:slatelinehq@gmail.com"
            className="font-medium text-foreground underline underline-offset-2 hover:text-accent"
          >
            slatelinehq@gmail.com
          </a>
          .
        </p>
      </section>
    </article>
  );
}
