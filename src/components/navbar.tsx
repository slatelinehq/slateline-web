import { Plus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import {
  DesktopNavFallback,
  DesktopNavLinks,
  MobileCoreNavFallback,
  MobileCoreNavTabs,
  TabletNavFallback,
  TabletNavLinks,
} from "@/components/nav-links";
import {
  NavbarDesktopAuth,
  NavbarMobileAuth,
} from "@/components/navbar-auth-controls";
import { ThemeToggle } from "@/components/theme-toggle";
import { getAuthSession } from "@/lib/auth";

async function DesktopAuthSlot() {
  const { userId, profile } = await getAuthSession();
  return (
    <NavbarDesktopAuth
      initialUserId={userId}
      initialProfile={
        profile
          ? {
              username: profile.username,
              display_name: profile.display_name,
              avatar_url: profile.avatar_url,
            }
          : null
      }
    />
  );
}

async function MobileAuthSlot() {
  const { userId, profile } = await getAuthSession();
  return (
    <NavbarMobileAuth
      initialUserId={userId}
      initialProfile={
        profile
          ? {
              username: profile.username,
              display_name: profile.display_name,
              avatar_url: profile.avatar_url,
            }
          : null
      }
    />
  );
}

export function Navbar() {
  return (
    <>
      <header className="glossy-navbar pt-safe sticky top-0 z-40 w-full">
        <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between gap-3 px-4 sm:gap-4 sm:px-6">
          {/* Left: Official brand logo mark + editorial serif wordmark */}
          <Link
            href="/"
            className="inline-flex min-h-11 shrink-0 items-center gap-2 font-display text-xl font-semibold tracking-tight whitespace-nowrap text-foreground transition-all duration-200 ease-out hover:opacity-90 active:scale-[0.97] sm:min-h-9"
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

          {/* Center: Spacious primary links with active route pills */}
          <Suspense fallback={<DesktopNavFallback />}>
            <DesktopNavLinks />
          </Suspense>

          {/* Compact tablet nav */}
          <Suspense fallback={<TabletNavFallback />}>
            <TabletNavLinks />
          </Suspense>

          {/* Right: Log CTA, ThemeToggle & Reactive Account Controls */}
          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/log"
              className="btn-primary-gloss hidden h-9 shrink-0 items-center gap-1.5 rounded-full bg-accent px-3.5 text-sm font-semibold whitespace-nowrap text-accent-fg transition-all duration-200 ease-out hover:bg-accent-hover active:scale-[0.97] sm:inline-flex"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Log</span>
            </Link>

            <ThemeToggle />

            <div className="hidden shrink-0 sm:flex">
              <Suspense
                fallback={
                  <span
                    className="inline-block h-9 w-24 animate-pulse rounded-full border border-border bg-surface-muted/80"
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
        <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-around gap-0.5 px-1.5">
          <Suspense fallback={<MobileCoreNavFallback />}>
            <MobileCoreNavTabs />
          </Suspense>

          <Suspense
            fallback={
              <span className="h-11 flex-1 rounded-xl" aria-hidden="true" />
            }
          >
            <MobileAuthSlot />
          </Suspense>
        </div>
      </nav>
    </>
  );
}
