export default function HomeLoading() {
  return (
    <div
      className="animate-pulse space-y-10"
      aria-label="Loading Slateline home"
      aria-busy="true"
    >
      <div className="h-52 rounded-2xl border border-border bg-surface" />

      <div className="space-y-4">
        <div className="h-4 w-44 rounded bg-surface-muted" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {[0, 1, 2, 3, 4, 5].map((k) => (
            <div
              key={k}
              className="aspect-[4/5] rounded-xl border border-border bg-surface"
            />
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <div className="h-4 w-40 rounded bg-surface-muted" />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2, 3, 4, 5].map((k) => (
            <div
              key={k}
              className="h-24 rounded-xl border border-border bg-surface"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
