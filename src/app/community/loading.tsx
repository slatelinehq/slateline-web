export default function CommunityLoading() {
  return (
    <div
      className="animate-pulse space-y-8"
      aria-label="Loading community"
      aria-busy="true"
    >
      <div className="space-y-2 border-b border-border pb-6">
        <div className="h-8 w-44 rounded-lg bg-surface-muted" />
        <div className="h-4 w-96 max-w-full rounded bg-surface-muted" />
      </div>
      <div className="grid gap-8 lg:grid-cols-[1fr_280px]">
        <div className="grid gap-4 sm:grid-cols-2">
          {[0, 1, 2, 3].map((k) => (
            <div
              key={k}
              className="h-56 rounded-xl border border-border bg-surface"
            />
          ))}
        </div>
        <div className="h-80 rounded-2xl border border-border bg-surface" />
      </div>
    </div>
  );
}
