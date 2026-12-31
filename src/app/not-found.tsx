import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md rounded-2xl border border-border bg-surface px-6 py-12 text-center">
      <p className="font-mono text-xs font-medium uppercase tracking-widest text-muted">
        404
      </p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight text-foreground">
        Page not found
      </h1>
      <p className="mt-2 text-sm text-muted">
        The profile or page you&apos;re looking for doesn&apos;t exist.
      </p>
      <div className="mt-6">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center justify-center rounded-full bg-accent px-5 text-sm font-medium text-accent-fg transition-colors hover:bg-accent-hover"
        >
          Back to Food Diary
        </Link>
      </div>
    </div>
  );
}
