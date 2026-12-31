export default function ProfileLoading() {
  return (
    <div
      className="animate-pulse space-y-6"
      aria-label="Loading profile"
      aria-busy="true"
    >
      <div className="h-48 rounded-2xl border border-border bg-surface" />
      <div className="flex gap-2 overflow-hidden">
        {[0, 1, 2, 3, 4].map((k) => (
          <div
            key={k}
            className="h-8 w-20 shrink-0 rounded-full border border-border bg-surface"
          />
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {[0, 1, 2, 3].map((k) => (
          <div
            key={k}
            className="h-44 rounded-xl border border-border bg-surface"
          />
        ))}
      </div>
    </div>
  );
}
