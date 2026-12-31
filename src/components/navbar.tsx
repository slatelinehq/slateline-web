import { Compass, Home, Plus, Search, User } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { getAuthSession } from "@/lib/auth";
import { NavbarUserMenu } from "@/components/navbar-user-menu";
import { ThemeToggle } from "@/components/theme-toggle";

const DESKTOP_LINKS = [
  { href: "/", label: "Home" },
  { href: "/community", label: "Community" },
  { href: "/explore", label: "Spots" },
  { href: "/lists", label: "Lists" },
  { href: "/members", label: "Members" },
] as const;

async function DesktopAuthSlot() {
  const { userId, profile } = await getAuthSession();

  if (!userId) {
    return (
      <Link
        href="/login"
        className="inline-flex h-11 shrink-0 items-center justify-center rounded-full border border-border bg-surface px-4 text-sm font-medium whitespace-nowrap text-foreground transition-colors hover:border-border-strong sm:h-9"
      >
        Sign in
      </Link>
    );
  }

  return (
    <NavbarUserMenu
      username={profile?.username ?? "account"}
      displayName={profile?.display_name ?? null}
      avatarUrl={profile?.avatar_url ?? null}
    />
  );
}

async function MobileAuthLink() {
  const { userId, profile } = await getAuthSession();

  if (!userId) {
    return (
      <Link
        href="/login"
        className="flex min-h-11 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-lg px-0.5 py-1 text-[10px] font-medium text-foreground transition-colors hover:bg-surface-muted"
      >
        <User className="h-4.5 w-4.5 text-muted" aria-hidden="true" />
        <span className="truncate">Sign in</span>
      </Link>
    );
  }

  const profileHref = profile?.username ? `/u/${profile.username}` : "/settings";

  return (
    <Link
      href={profileHref}
      className="flex min-h-11 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-lg px-0.5 py-1 text-[10px] font-medium text-foreground transition-colors hover:bg-surface-muted"
    >
      <User className="h-4.5 w-4.5 text-muted" aria-hidden="true" />
      <span className="truncate">Profile</span>
    </Link>
  );
}

export function Navbar() {
  return (
    <>
      <header className="glossy-navbar pt-safe sticky top-0 z-40 w-full">
        <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between gap-3 px-4 sm:gap-4 sm:px-6">
          {/* Left: Brand mark + editorial serif wordmark */}
          <Link
            href="/"
            className="inline-flex min-h-11 shrink-0 items-center gap-2 font-display text-xl font-semibold tracking-tight whitespace-nowrap text-foreground sm:min-h-9"
          >
            <Image
              src="/images/brand/logo-mark.png"
              alt=""
              width={28}
              height={28}
              className="h-7 w-7 shrink-0 rounded-md object-contain"
              priority
            />
            <span>Slateline</span>
          </Link>

          {/* Center: Spacious primary links (no collision with + Log) */}
          <nav
            aria-label="Primary navigation"
            className="hidden min-w-0 items-center justify-center gap-0.5 lg:flex lg:gap-1"
          >
            {DESKTOP_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="inline-flex h-9 shrink-0 items-center rounded-full px-2.5 text-sm font-medium whitespace-nowrap text-muted transition-colors hover:bg-surface-muted/80 hover:text-foreground xl:px-3"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Compact tablet nav */}
          <nav
            aria-label="Tablet navigation"
            className="hidden min-w-0 items-center justify-center gap-0.5 sm:flex lg:hidden"
          >
            <Link
              href="/community"
              className="inline-flex h-9 shrink-0 items-center rounded-full px-2.5 text-xs font-medium whitespace-nowrap text-muted transition-colors hover:bg-surface-muted/80 hover:text-foreground"
            >
              Community
            </Link>
            <Link
              href="/explore"
              className="inline-flex h-9 shrink-0 items-center rounded-full px-2.5 text-xs font-medium whitespace-nowrap text-muted transition-colors hover:bg-surface-muted/80 hover:text-foreground"
            >
              Spots
            </Link>
            <Link
              href="/lists"
              className="inline-flex h-9 shrink-0 items-center rounded-full px-2.5 text-xs font-medium whitespace-nowrap text-muted transition-colors hover:bg-surface-muted/80 hover:text-foreground"
            >
              Lists
            </Link>
          </nav>

          {/* Right: Log CTA, ThemeToggle & Account menu */}
          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/log"
              className="hidden h-9 shrink-0 items-center gap-1.5 rounded-full bg-accent px-3.5 text-sm font-semibold whitespace-nowrap text-accent-fg transition-colors hover:bg-accent-hover sm:inline-flex"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Log</span>
            </Link>

            <ThemeToggle />

            <div className="hidden shrink-0 sm:flex">
              <Suspense
                fallback={
                  <span
                    className="inline-block h-9 w-24 rounded-full border border-border bg-surface-muted"
                    aria-hidden="true"
                  />
                }
              >
                <DesktopAuthSlot />
              </Suspense>
            </div>
          </div>
        </div>
      </header>

      {/* Compact glossy mobile bottom navigation bar */}
      <nav
        aria-label="Mobile navigation"
        className="glossy-bottom-nav pb-safe fixed inset-x-0 bottom-0 z-40 sm:hidden"
      >
        <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-around gap-0.5 px-1">
          <Link
            href="/"
            className="flex min-h-11 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-lg px-0.5 py-1 text-[10px] font-medium text-foreground transition-colors hover:bg-surface-muted"
          >
            <Home className="h-4.5 w-4.5 text-muted" aria-hidden="true" />
            <span className="truncate">Home</span>
          </Link>

          <Link
            href="/community"
            className="flex min-h-11 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-lg px-0.5 py-1 text-[10px] font-medium text-foreground transition-colors hover:bg-surface-muted"
          >
            <Compass className="h-4.5 w-4.5 text-muted" aria-hidden="true" />
            <span className="truncate">Community</span>
          </Link>

          <Link
            href="/explore"
            className="flex min-h-11 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-lg px-0.5 py-1 text-[10px] font-medium text-foreground transition-colors hover:bg-surface-muted"
          >
            <Search className="h-4.5 w-4.5 text-muted" aria-hidden="true" />
            <span className="truncate">Spots</span>
          </Link>

          <Link
            href="/log"
            className="flex min-h-11 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-lg px-0.5 py-1 text-[10px] font-semibold text-accent transition-colors hover:bg-accent-soft"
          >
            <Plus className="h-4.5 w-4.5" aria-hidden="true" />
            <span className="truncate">Log</span>
          </Link>

          <Suspense
            fallback={
              <span className="h-11 flex-1 rounded-lg" aria-hidden="true" />
            }
          >
            <MobileAuthLink />
          </Suspense>
        </div>
      </nav>
    </>
  );
}
