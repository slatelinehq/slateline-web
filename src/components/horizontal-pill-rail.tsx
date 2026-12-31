"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

type HorizontalPillRailProps = {
  children: React.ReactNode;
  ariaLabel?: string;
  fadeSurface?: "surface" | "background";
  className?: string;
  innerClassName?: string;
  as?: "div" | "nav";
};

export function HorizontalPillRail({
  children,
  ariaLabel,
  fadeSurface = "surface",
  className = "",
  innerClassName = "",
  as = "div",
}: HorizontalPillRailProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollState = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    setCanScrollLeft(el.scrollLeft > 2);
    setCanScrollRight(maxScroll > 2 && el.scrollLeft < maxScroll - 2);
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    updateScrollState();

    const handleScroll = () => updateScrollState();
    el.addEventListener("scroll", handleScroll, { passive: true });

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(() => updateScrollState());
      observer.observe(el);
      if (el.firstElementChild) {
        observer.observe(el.firstElementChild);
      }
    }
    window.addEventListener("resize", updateScrollState);

    return () => {
      el.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", updateScrollState);
      observer?.disconnect();
    };
  }, [updateScrollState, children]);

  function scrollByOffset(delta: number) {
    scrollRef.current?.scrollBy({ left: delta, behavior: "smooth" });
  }

  const leftFadeClass =
    fadeSurface === "background"
      ? "bg-gradient-to-r from-background via-background/90 to-transparent"
      : "bg-gradient-to-r from-surface via-surface/90 to-transparent";
  const rightFadeClass =
    fadeSurface === "background"
      ? "bg-gradient-to-l from-background via-background/90 to-transparent"
      : "bg-gradient-to-l from-surface via-surface/90 to-transparent";
  const btnBgClass =
    fadeSurface === "background" ? "bg-surface" : "bg-background";

  const Wrapper = as;

  return (
    <Wrapper
      aria-label={ariaLabel}
      className={`relative min-w-0 ${className}`.trim()}
    >
      <div
        ref={scrollRef}
        className={`no-scrollbar flex items-center gap-2 overflow-x-auto scroll-smooth py-0.5 ${innerClassName}`.trim()}
      >
        {children}
      </div>

      {canScrollLeft && (
        <div
          className={`pointer-events-none absolute inset-y-0 left-0 hidden w-12 items-center justify-start sm:flex ${leftFadeClass}`}
        >
          <button
            type="button"
            onClick={() => scrollByOffset(-240)}
            aria-label="Scroll left"
            className={`pointer-events-auto inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-border text-foreground shadow-xs transition-colors hover:border-border-strong hover:text-accent ${btnBgClass}`}
          >
            <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {canScrollRight && (
        <div
          className={`pointer-events-none absolute inset-y-0 right-0 hidden w-12 items-center justify-end sm:flex ${rightFadeClass}`}
        >
          <button
            type="button"
            onClick={() => scrollByOffset(240)}
            aria-label="Scroll right"
            className={`pointer-events-auto inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-border text-foreground shadow-xs transition-colors hover:border-border-strong hover:text-accent ${btnBgClass}`}
          >
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}
    </Wrapper>
  );
}
