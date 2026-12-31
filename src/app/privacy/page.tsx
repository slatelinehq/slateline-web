import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy",
  description: "How Slateline handles account data, public diaries, and uploads.",
};

export default function PrivacyPage() {
  return (
    <article className="mx-auto w-full max-w-3xl space-y-6">
      <header className="space-y-2 border-b border-border pb-6">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">
          Privacy Notice
        </h1>
        <p className="text-xs text-muted">Last updated: December 31, 2026</p>
      </header>

      <section className="space-y-2 text-sm leading-relaxed text-muted">
        <h2 className="text-base font-semibold text-foreground">
          Account &amp; Profile Data
        </h2>
        <p>
          Slateline stores your authentication credentials and profile details
          (username, display name, city, bio, and optional avatar) securely in
          Supabase. Your email address is private and never shown on public
          profiles.
        </p>
      </section>

      <section className="space-y-2 text-sm leading-relaxed text-muted">
        <h2 className="text-base font-semibold text-foreground">
          Public Visibility
        </h2>
        <p>
          Slateline is a public social diary. Profiles, dish logs, ratings,
          reviews, menu additions, ranked lists, follows, and likes are publicly
          readable so links can be shared with anyone.
        </p>
      </section>

      <section className="space-y-2 text-sm leading-relaxed text-muted">
        <h2 className="text-base font-semibold text-foreground">
          Uploaded Photos
        </h2>
        <p>
          Dish photos and avatars are compressed in your browser before being
          uploaded to your user-scoped folder in Supabase Storage. Only you can
          modify or delete files in your folder. Deleting a dish entry or
          removing your avatar deletes the associated stored image.
        </p>
      </section>

      <section className="space-y-2 text-sm leading-relaxed text-muted">
        <h2 className="text-base font-semibold text-foreground">Contact</h2>
        <p>
          Questions or deletion requests? Email{" "}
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
