"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";

const OPTIONS = [
  { value: "system", label: "Use system theme", icon: Monitor },
  { value: "light", label: "Switch to light theme", icon: Sun },
  { value: "dark", label: "Switch to dark theme", icon: Moon },
] as const;

const emptySubscribe = () => () => {};

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  return (
    <div
      role="group"
      aria-label="Theme preference"
      className="inline-flex items-center rounded-full border border-border bg-surface-muted/80 p-0.5"
    >
      {OPTIONS.map(({ value, label, icon: Icon }) => {
        const active = mounted ? theme === value : value === "system";
        return (
          <button
            key={value}
            type="button"
            onClick={() => setTheme(value)}
            aria-label={label}
            aria-pressed={active}
            title={value.charAt(0).toUpperCase() + value.slice(1)}
            className={`inline-flex h-11 w-11 items-center justify-center rounded-full transition-colors sm:h-8 sm:w-8 ${
              active
                ? "bg-surface text-foreground shadow-xs ring-1 ring-border"
                : "text-muted hover:text-foreground"
            }`}
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
          </button>
        );
      })}
    </div>
  );
}
