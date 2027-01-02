"use client";

import {
  Bookmark,
  CalendarDays,
  ChevronDown,
  ListPlus,
  LogOut,
  Settings,
  User,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Avatar } from "@/components/avatar";
import { createClient } from "@/lib/supabase/client";

type NavbarUserMenuProps = {
  username: string;
  displayName: string | null;
  avatarUrl?: string | null;
};

export function NavbarUserMenu({
  username,
  displayName,
  avatarUrl = null,
}: NavbarUserMenuProps) {
  const [openForPath, setOpenForPath] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const open = openForPath === pathname;

  useEffect(() => {
    if (!open) return;

    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpenForPath(null);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpenForPath(null);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  async function handleSignOut() {
    setSigningOut(true);
    const supabase = createClient();
    await supabase.auth.signOut();
    setOpenForPath(null);
    // Hard reload clears cached SSR auth state across desktop & mobile navbars atomically
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign("/");
  }

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() =>
          setOpenForPath((prev) => (prev === pathname ? null : pathname))
        }
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={`Account menu for @${username}`}
        className={`inline-flex h-11 shrink-0 cursor-pointer items-center gap-2 rounded-full border px-2.5 text-sm font-medium text-foreground shadow-2xs transition-all duration-200 ease-out active:scale-[0.97] sm:h-9 ${
          open
            ? "border-accent/40 bg-surface-muted/90"
            : "border-border bg-surface hover:border-border-strong hover:bg-surface-muted/60"
        }`}
      >
        <Avatar src={avatarUrl} name={displayName || username} size="xs" />
        <span className="max-w-[100px] truncate lg:max-w-[132px]">
          @{username}
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-muted transition-transform duration-200 ease-out ${
            open ? "rotate-180 text-accent" : ""
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="menu"
          className="glossy-popover animate-surface-in absolute right-0 mt-2 w-56 origin-top-right rounded-2xl p-1.5"
        >
          <div className="border-b border-border/80 px-3 py-2">
            <p className="truncate text-sm font-semibold text-foreground">
              {displayName || username}
            </p>
            <p className="truncate font-mono text-xs text-muted">@{username}</p>
          </div>

          <div className="mt-1 flex flex-col gap-0.5">
            <Link
              href={`/u/${username}`}
              role="menuitem"
              onClick={() => setOpenForPath(null)}
              className="flex min-h-11 items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-foreground transition-all duration-150 ease-out hover:bg-surface-muted/90 active:scale-[0.98] sm:min-h-9"
            >
              <User className="h-4 w-4 text-muted" aria-hidden="true" />
              Profile
            </Link>
            <Link
              href={`/u/${username}?tab=diary`}
              role="menuitem"
              onClick={() => setOpenForPath(null)}
              className="flex min-h-11 items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-foreground transition-all duration-150 ease-out hover:bg-surface-muted/90 active:scale-[0.98] sm:min-h-9"
            >
              <CalendarDays className="h-4 w-4 text-muted" aria-hidden="true" />
              Diary
            </Link>
            <Link
              href={`/u/${username}?tab=wishlist`}
              role="menuitem"
              onClick={() => setOpenForPath(null)}
              className="flex min-h-11 items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-foreground transition-all duration-150 ease-out hover:bg-surface-muted/90 active:scale-[0.98] sm:min-h-9"
            >
              <Bookmark className="h-4 w-4 text-muted" aria-hidden="true" />
              Want to Try
            </Link>
            <Link
              href="/lists/new"
              role="menuitem"
              onClick={() => setOpenForPath(null)}
              className="flex min-h-11 items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-foreground transition-all duration-150 ease-out hover:bg-surface-muted/90 active:scale-[0.98] sm:min-h-9"
            >
              <ListPlus className="h-4 w-4 text-muted" aria-hidden="true" />
              New list
            </Link>
            <Link
              href="/settings"
              role="menuitem"
              onClick={() => setOpenForPath(null)}
              className="flex min-h-11 items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-foreground transition-all duration-150 ease-out hover:bg-surface-muted/90 active:scale-[0.98] sm:min-h-9"
            >
              <Settings className="h-4 w-4 text-muted" aria-hidden="true" />
              Settings
            </Link>
            <button
              type="button"
              role="menuitem"
              onClick={handleSignOut}
              disabled={signingOut}
              className="flex min-h-11 w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm text-danger transition-all duration-150 ease-out hover:bg-danger-bg active:scale-[0.98] disabled:opacity-60 sm:min-h-9"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              {signingOut ? "Signing out..." : "Sign out"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
