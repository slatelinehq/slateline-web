export function VegIndicator({ isVeg }: { isVeg: boolean | null }) {
  if (isVeg === null || isVeg === undefined) return null;

  return (
    <span
      title={isVeg ? "Vegetarian" : "Non-vegetarian"}
      aria-label={isVeg ? "Vegetarian" : "Non-vegetarian"}
      className={`inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-[3px] border ${
        isVeg ? "border-herb" : "border-accent"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          isVeg ? "bg-herb" : "bg-accent"
        }`}
      />
    </span>
  );
}
