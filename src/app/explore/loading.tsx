export default function ExploreLoading() {
  return (
    <div
      className="animate-pulse space-y-6"
      aria-label="Loading explore"
      aria-busy="true"
    >
      <div className="space-y-2 border-b border-border pb-6">
        <div className="h-8 w-36 rounded-lg bg-surface-muted" />
        <div className="h-4 w-80 max-w-full rounded bg-surface-muted" />
      </div>
      <div className="h-11 rounded-xl border border-border bg-surface" />
      <div className="flex gap-2 overflow-hidden">
        {[0, 1, 2, 3, 4].map((k) => (
          <div
            key={k}
            className="h-8 w-24 shrink-0 rounded-full border border-border bg-surface"
          />
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2, 3, 4, 5].map((k) => (
          <div
            key={k}
            className="h-32 rounded-xl border border-border bg-surface"
          />
        ))}
      </div>
    </div>
  );
}
