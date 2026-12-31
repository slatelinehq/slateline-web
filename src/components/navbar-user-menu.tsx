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
import { useRouter } from "next/navigation";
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
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (!open) return;

    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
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
    setOpen(false);
    router.push("/");
    router.refresh();
  }

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={`Account menu for @${username}`}
        className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full border border-border bg-surface px-2.5 text-sm font-medium text-foreground transition-colors hover:border-border-strong sm:h-9"
      >
        <Avatar
          src={avatarUrl}
          name={displayName || username}
          size="xs"
        />
        <span className="max-w-[100px] truncate lg:max-w-[132px]">
          @{username}
        </span>
        <ChevronDown
          className="h-3.5 w-3.5 shrink-0 text-muted"
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-56 rounded-xl border border-border bg-surface p-1.5 shadow-sm"
        >
          <div className="border-b border-border px-3 py-2">
            <p className="truncate text-sm font-semibold text-foreground">
              {displayName || username}
            </p>
            <p className="truncate font-mono text-xs text-muted">@{username}</p>
          </div>

          <div className="mt-1 flex flex-col gap-0.5">
            <Link
              href={`/u/${username}`}
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex min-h-11 items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-foreground transition-colors hover:bg-surface-muted sm:min-h-9"
            >
              <User className="h-4 w-4 text-muted" aria-hidden="true" />
              Profile
            </Link>
            <Link
              href={`/u/${username}?tab=diary`}
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex min-h-11 items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-foreground transition-colors hover:bg-surface-muted sm:min-h-9"
            >
              <CalendarDays className="h-4 w-4 text-muted" aria-hidden="true" />
              Diary
            </Link>
            <Link
              href={`/u/${username}?tab=wishlist`}
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex min-h-11 items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-foreground transition-colors hover:bg-surface-muted sm:min-h-9"
            >
              <Bookmark className="h-4 w-4 text-muted" aria-hidden="true" />
              Want to Try
            </Link>
            <Link
              href="/lists/new"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex min-h-11 items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-foreground transition-colors hover:bg-surface-muted sm:min-h-9"
            >
              <ListPlus className="h-4 w-4 text-muted" aria-hidden="true" />
              New list
            </Link>
            <Link
              href="/settings"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex min-h-11 items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-foreground transition-colors hover:bg-surface-muted sm:min-h-9"
            >
              <Settings className="h-4 w-4 text-muted" aria-hidden="true" />
              Settings
            </Link>
            <button
              type="button"
              role="menuitem"
              onClick={handleSignOut}
              disabled={signingOut}
              className="flex min-h-11 w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-danger transition-colors hover:bg-danger-bg disabled:opacity-60 sm:min-h-9"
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
