"use client";

import { Compass, Home, Plus, Search } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const DESKTOP_LINKS = [
  { href: "/", label: "Home" },
  { href: "/community", label: "Community" },
  { href: "/explore", label: "Spots" },
  { href: "/lists", label: "Lists" },
  { href: "/members", label: "Members" },
] as const;

const TABLET_LINKS = [
  { href: "/community", label: "Community" },
  { href: "/explore", label: "Spots" },
  { href: "/lists", label: "Lists" },
] as const;

function isRouteActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function DesktopNavList({ pathname }: { pathname: string | null }) {
  return (
    <nav
      aria-label="Primary navigation"
      className="hidden min-w-0 items-center justify-center gap-0.5 lg:flex lg:gap-1"
    >
      {DESKTOP_LINKS.map((link) => {
        const active = pathname ? isRouteActive(pathname, link.href) : false;
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={`relative inline-flex h-9 shrink-0 items-center rounded-full px-2.5 text-sm font-medium whitespace-nowrap transition-all duration-200 ease-out active:scale-[0.97] xl:px-3 ${
              active
                ? "bg-accent-soft text-accent-soft-fg shadow-2xs ring-1 ring-accent/20"
                : "text-muted hover:bg-surface-muted/80 hover:text-foreground"
            }`}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function DesktopNavLinks() {
  const pathname = usePathname();
  return <DesktopNavList pathname={pathname} />;
}

export function DesktopNavFallback() {
  return <DesktopNavList pathname={null} />;
}

function TabletNavList({ pathname }: { pathname: string | null }) {
  return (
    <nav
      aria-label="Tablet navigation"
      className="hidden min-w-0 items-center justify-center gap-0.5 sm:flex lg:hidden"
    >
      {TABLET_LINKS.map((link) => {
        const active = pathname ? isRouteActive(pathname, link.href) : false;
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={`inline-flex h-9 shrink-0 items-center rounded-full px-2.5 text-xs font-medium whitespace-nowrap transition-all duration-200 ease-out active:scale-[0.97] ${
              active
                ? "bg-accent-soft text-accent-soft-fg ring-1 ring-accent/20"
                : "text-muted hover:bg-surface-muted/80 hover:text-foreground"
            }`}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function TabletNavLinks() {
  const pathname = usePathname();
  return <TabletNavList pathname={pathname} />;
}

export function TabletNavFallback() {
  return <TabletNavList pathname={null} />;
}

const MOBILE_TABS = [
  { href: "/", label: "Home", icon: Home, accent: false },
  { href: "/community", label: "Community", icon: Compass, accent: false },
  { href: "/explore", label: "Spots", icon: Search, accent: false },
  { href: "/log", label: "Log", icon: Plus, accent: true },
] as const;

function MobileCoreNavList({ pathname }: { pathname: string | null }) {
  return (
    <>
      {MOBILE_TABS.map(({ href, label, icon: Icon, accent }) => {
        const active = pathname ? isRouteActive(pathname, href) : false;
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`relative flex min-h-11 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-xl px-0.5 py-1 text-[10px] transition-all duration-200 ease-out active:scale-[0.93] ${
              active
                ? "font-semibold text-accent"
                : accent
                  ? "font-semibold text-accent hover:bg-accent-soft/70"
                  : "font-medium text-foreground/85 hover:bg-surface-muted/70"
            }`}
          >
            {active && (
              <span
                aria-hidden="true"
                className="absolute top-0.5 h-0.5 w-5 rounded-full bg-accent"
              />
            )}
            <Icon
              className={`h-4.5 w-4.5 transition-colors ${
                active || accent ? "text-accent" : "text-muted"
              }`}
              aria-hidden="true"
            />
            <span className="truncate">{label}</span>
          </Link>
        );
      })}
    </>
  );
}

export function MobileCoreNavTabs() {
  const pathname = usePathname();
  return <MobileCoreNavList pathname={pathname} />;
}

export function MobileCoreNavFallback() {
  return <MobileCoreNavList pathname={null} />;
}
