import Image from "next/image";

type AvatarProps = {
  src?: string | null;
  name: string;
  size?: "xs" | "sm" | "md" | "lg";
  className?: string;
};

const SIZE_MAP = {
  xs: { box: "h-6 w-6 text-[10px]", px: 24 },
  sm: { box: "h-8 w-8 text-xs", px: 32 },
  md: { box: "h-10 w-10 text-sm", px: 40 },
  lg: { box: "h-14 w-14 text-xl", px: 56 },
} as const;

export function Avatar({ src, name, size = "md", className = "" }: AvatarProps) {
  const { box, px } = SIZE_MAP[size];
  const initial = (name || "S").charAt(0).toUpperCase();

  if (src) {
    return (
      <span
        className={`relative inline-flex shrink-0 overflow-hidden rounded-full border border-border bg-surface-muted ${box} ${className}`}
      >
        <Image
          src={src}
          alt={name}
          fill
          sizes={`${px}px`}
          className="object-cover"
        />
      </span>
    );
  }

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full border border-border bg-accent-soft font-semibold text-accent-soft-fg ${box} ${className}`}
      aria-hidden="true"
    >
      {initial}
    </span>
  );
}
