"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export function NavigationProgress() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const routeKey = `${pathname}?${searchParams.toString()}`;

  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);
  const timersRef = useRef<number[]>([]);
  const lastRouteRef = useRef(routeKey);

  function clearTimers() {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }

  // Complete progress bar whenever the route changes
  useEffect(() => {
    if (lastRouteRef.current === routeKey) return;
    lastRouteRef.current = routeKey;
    clearTimers();
    setProgress(100);
    const hideId = window.setTimeout(() => {
      setVisible(false);
      setProgress(0);
    }, 220);
    timersRef.current.push(hideId);
    return () => clearTimers();
  }, [routeKey]);

  // Listen for internal link clicks to start the slim top progress bar immediately
  useEffect(() => {
    function handleDocumentClick(event: MouseEvent) {
      if (event.defaultPrevented) return;
      if (event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }

      const target = event.target as HTMLElement | null;
      const anchor = target?.closest("a");
      if (!anchor) return;

      const hrefAttr = anchor.getAttribute("href");
      if (
        !hrefAttr ||
        hrefAttr.startsWith("#") ||
        hrefAttr.startsWith("mailto:") ||
        hrefAttr.startsWith("tel:")
      ) {
        return;
      }
      if (anchor.target && anchor.target !== "_self") return;
      if (anchor.hasAttribute("download")) return;

      let dest: URL;
      try {
        dest = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }
      if (dest.origin !== window.location.origin) return;

      const destKey = `${dest.pathname}${dest.search}`;
      const currentKey = `${window.location.pathname}${window.location.search}`;
      if (destKey === currentKey) return;

      clearTimers();
      setVisible(true);
      setProgress(18);
      timersRef.current.push(
        window.setTimeout(() => setProgress(52), 90),
        window.setTimeout(() => setProgress(78), 320),
        window.setTimeout(() => setProgress(90), 900),
        // Safety auto-hide if navigation is canceled or stays on page
        window.setTimeout(() => {
          setVisible(false);
          setProgress(0);
        }, 6000)
      );
    }

    document.addEventListener("click", handleDocumentClick, true);
    return () => {
      document.removeEventListener("click", handleDocumentClick, true);
      clearTimers();
    };
  }, []);

  if (!visible && progress === 0) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[2px]"
    >
      <div
        className="h-full bg-gradient-to-r from-accent via-[#e87930] to-saffron transition-[width,opacity] duration-200 ease-out"
        style={{
          width: `${progress}%`,
          opacity: visible ? 1 : 0,
        }}
      />
    </div>
  );
}
