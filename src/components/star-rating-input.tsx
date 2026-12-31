"use client";

import { useId, useState } from "react";
import { StarIconVisual } from "@/components/star-display";

type StarRatingInputProps = {
  value: number;
  onChange: (rating: number) => void;
};

export function StarRatingInput({ value, onChange }: StarRatingInputProps) {
  const reactId = useId();
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const displayValue = hoverRating ?? value;

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowRight" || event.key === "ArrowUp") {
      event.preventDefault();
      onChange(Math.min(5, Number((value + 0.5).toFixed(1))));
    } else if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
      event.preventDefault();
      onChange(Math.max(0.5, Number((value - 0.5).toFixed(1))));
    } else if (event.key === "Home") {
      event.preventDefault();
      onChange(0.5);
    } else if (event.key === "End") {
      event.preventDefault();
      onChange(5);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div
        role="slider"
        tabIndex={0}
        aria-label="Dish rating"
        aria-valuemin={0.5}
        aria-valuemax={5}
        aria-valuenow={value}
        aria-valuetext={`${value.toFixed(1)} out of 5 stars`}
        onKeyDown={handleKeyDown}
        onMouseLeave={() => setHoverRating(null)}
        className="inline-flex items-center rounded-xl border border-border bg-background p-1 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
      >
        {[1, 2, 3, 4, 5].map((star) => {
          const halfVal = star - 0.5;
          const fill =
            displayValue >= star
              ? "full"
              : displayValue >= halfVal
                ? "half"
                : "empty";

          return (
            <div key={star} className="relative h-11 w-11 shrink-0">
              <div className="pointer-events-none flex h-full w-full items-center justify-center">
                <StarIconVisual
                  fill={fill}
                  size="lg"
                  clipId={`input-${reactId}-${star}`}
                />
              </div>

              <button
                type="button"
                tabIndex={-1}
                aria-label={`Rate ${halfVal} stars`}
                onMouseEnter={() => setHoverRating(halfVal)}
                onClick={() => onChange(halfVal)}
                className="absolute inset-y-0 left-0 w-1/2 cursor-pointer"
              />
              <button
                type="button"
                tabIndex={-1}
                aria-label={`Rate ${star} stars`}
                onMouseEnter={() => setHoverRating(star)}
                onClick={() => onChange(star)}
                className="absolute inset-y-0 right-0 w-1/2 cursor-pointer"
              />
            </div>
          );
        })}
      </div>

      <span className="inline-flex min-w-16 items-center justify-center rounded-full border border-border bg-surface-muted px-3 py-1.5 text-sm font-semibold text-foreground">
        {value.toFixed(1)} ★
      </span>
    </div>
  );
}
