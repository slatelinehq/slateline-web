const STAR_PATH =
  "M12 2.25l2.92 5.91 6.53.95-4.72 4.6 1.11 6.5L12 17.14l-5.84 3.07 1.11-6.5-4.72-4.6 6.53-.95L12 2.25z";

export function StarIconVisual({
  fill,
  size = "sm",
  clipId,
}: {
  fill: "empty" | "half" | "full";
  size?: "sm" | "md" | "lg";
  clipId: string;
}) {
  const cls =
    size === "lg" ? "h-7 w-7" : size === "md" ? "h-5 w-5" : "h-3.5 w-3.5";

  if (fill === "full") {
    return (
      <svg viewBox="0 0 24 24" className={`${cls} shrink-0`} aria-hidden="true">
        <path
          d={STAR_PATH}
          fill="var(--saffron)"
          stroke="var(--saffron)"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (fill === "half") {
    return (
      <svg viewBox="0 0 24 24" className={`${cls} shrink-0`} aria-hidden="true">
        <defs>
          <clipPath id={clipId}>
            <rect x="0" y="0" width="12" height="24" />
          </clipPath>
        </defs>
        <path
          d={STAR_PATH}
          fill="none"
          stroke="var(--border-strong)"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path
          d={STAR_PATH}
          fill="var(--saffron)"
          stroke="var(--saffron)"
          strokeWidth="1.5"
          strokeLinejoin="round"
          clipPath={`url(#${clipId})`}
        />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" className={`${cls} shrink-0`} aria-hidden="true">
      <path
        d={STAR_PATH}
        fill="none"
        stroke="var(--border-strong)"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function StarDisplay({
  rating,
  size = "sm",
  idPrefix,
}: {
  rating: number;
  size?: "sm" | "md";
  idPrefix: string;
}) {
  const rounded = Math.round(rating * 2) / 2;

  return (
    <span
      className="inline-flex items-center gap-0.5"
      aria-label={`${rating.toFixed(1)} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((starIndex) => {
        const fill =
          rounded >= starIndex
            ? "full"
            : rounded >= starIndex - 0.5
              ? "half"
              : "empty";
        return (
          <StarIconVisual
            key={starIndex}
            fill={fill}
            size={size}
            clipId={`star-${idPrefix}-${starIndex}`}
          />
        );
      })}
    </span>
  );
}
