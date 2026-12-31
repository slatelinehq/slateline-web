export default function SpotLoading() {
  return (
    <div
      className="animate-pulse space-y-6"
      aria-label="Loading spot"
      aria-busy="true"
    >
      <div className="h-64 rounded-2xl border border-border bg-surface sm:h-80" />
      <div className="h-12 rounded-xl border border-border bg-surface" />
      <div className="space-y-2 rounded-2xl border border-border bg-surface p-4">
        {[0, 1, 2, 3, 4].map((k) => (
          <div key={k} className="h-12 rounded-lg bg-surface-muted" />
        ))}
      </div>
    </div>
  );
}
