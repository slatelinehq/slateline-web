import { BadgeCheck } from "lucide-react";

type CuratorBadgeProps = {
  badge?: string | null;
  compact?: boolean;
};

export function CuratorBadge({ badge, compact = false }: CuratorBadgeProps) {
  const label = badge?.trim();
  if (!label) return null;

  const isOfficial = label.toLowerCase() === "official";

  return (
    <span
      title={label}
      className={`inline-flex shrink-0 items-center gap-1 rounded-full border font-semibold whitespace-nowrap ${
        isOfficial
          ? "border-accent/40 bg-accent-soft text-accent-soft-fg"
          : "border-border-strong bg-surface-muted text-foreground/85"
      } ${
        compact
          ? "px-1.5 py-0.5 text-[9px] uppercase tracking-wide"
          : "px-2 py-0.5 text-[10px] uppercase tracking-wide"
      }`}
    >
      <BadgeCheck className={compact ? "h-2.5 w-2.5" : "h-3 w-3"} aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
