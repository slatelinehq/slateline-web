"use client";

import { User } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Avatar } from "@/components/avatar";
import { NavbarUserMenu } from "@/components/navbar-user-menu";
import { createClient } from "@/lib/supabase/client";

export type ClientNavProfile = {
  username: string;
  display_name: string | null;
  avatar_url: string | null;
};

type AuthControlsProps = {
  initialUserId: string | null;
  initialProfile: ClientNavProfile | null;
};

function useSyncedNavAuth(
  initialUserId: string | null,
  initialProfile: ClientNavProfile | null
) {
  const pathname = usePathname();
  const [liveState, setLiveState] = useState<{
    baseUserId: string | null;
    userId: string | null;
    profile: ClientNavProfile | null;
  } | null>(null);

  const activeOverride =
    liveState && liveState.baseUserId === initialUserId ? liveState : null;
  const userId = activeOverride ? activeOverride.userId : initialUserId;
  const profile = activeOverride ? activeOverride.profile : initialProfile;

  useEffect(() => {
    const supabase = createClient();
    let cancelled = false;

    async function loadProfile(uid: string) {
      const { data } = await supabase
        .from("profiles")
        .select("username, display_name, avatar_url")
        .eq("id", uid)
        .maybeSingle();

      if (!cancelled && data) {
        setLiveState({
          baseUserId: initialUserId,
          userId: uid,
          profile: {
            username: data.username,
            display_name: data.display_name,
            avatar_url: data.avatar_url,
          },
        });
      }
    }

    // Reconcile immediately on mount/route transition in case cookies updated client-side
    supabase.auth.getSession().then(({ data }) => {
      if (cancelled) return;
      const sessionUserId = data.session?.user?.id ?? null;
      if (!sessionUserId) {
        if (initialUserId !== null) {
          setLiveState({
            baseUserId: initialUserId,
            userId: null,
            profile: null,
          });
        }
      } else if (sessionUserId !== initialUserId) {
        setLiveState({
          baseUserId: initialUserId,
          userId: sessionUserId,
          profile: null,
        });
        void loadProfile(sessionUserId);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (cancelled) return;
      if (event === "SIGNED_OUT" || !session?.user) {
        setLiveState({
          baseUserId: initialUserId,
          userId: null,
          profile: null,
        });
        return;
      }

      if (
        event === "SIGNED_IN" ||
        event === "TOKEN_REFRESHED" ||
        event === "USER_UPDATED"
      ) {
        setLiveState({
          baseUserId: initialUserId,
          userId: session.user.id,
          profile:
            session.user.id === initialUserId ? initialProfile : null,
        });
        void loadProfile(session.user.id);
      }
    });

    return () => {
      cancelled = true;
      subscription.unsubscribe();
    };
  }, [initialUserId, initialProfile, pathname]);

  return { userId, profile };
}

export function NavbarDesktopAuth({
  initialUserId,
  initialProfile,
}: AuthControlsProps) {
  const { userId, profile } = useSyncedNavAuth(initialUserId, initialProfile);

  if (!userId) {
    return (
      <Link
        href="/login"
        className="inline-flex h-11 shrink-0 items-center justify-center rounded-full border border-border bg-surface px-4 text-sm font-medium whitespace-nowrap text-foreground shadow-2xs transition-all duration-200 ease-out hover:border-border-strong hover:bg-surface-muted/70 active:scale-[0.97] sm:h-9"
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

export function NavbarMobileAuth({
  initialUserId,
  initialProfile,
}: AuthControlsProps) {
  const pathname = usePathname();
  const { userId, profile } = useSyncedNavAuth(initialUserId, initialProfile);

  if (!userId) {
    const isActive = pathname === "/login";
    return (
      <Link
        href="/login"
        aria-current={isActive ? "page" : undefined}
        className={`relative flex min-h-11 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-xl px-0.5 py-1 text-[10px] font-medium transition-all duration-200 ease-out active:scale-[0.93] ${
          isActive
            ? "text-accent"
            : "text-foreground/85 hover:bg-surface-muted/70"
        }`}
      >
        {isActive && (
          <span
            aria-hidden="true"
            className="absolute top-0.5 h-0.5 w-5 rounded-full bg-accent"
          />
        )}
        <User
          className={`h-4.5 w-4.5 transition-colors ${
            isActive ? "text-accent" : "text-muted"
          }`}
          aria-hidden="true"
        />
        <span className="truncate">Sign in</span>
      </Link>
    );
  }

  const username = profile?.username ?? null;
  const profileHref = username ? `/u/${username}` : "/settings";
  const isActive = Boolean(
    username
      ? pathname === `/u/${username}` || pathname.startsWith(`/u/${username}/`)
      : pathname === "/settings"
  );

  return (
    <Link
      href={profileHref}
      aria-current={isActive ? "page" : undefined}
      className={`relative flex min-h-11 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-xl px-0.5 py-1 text-[10px] font-medium transition-all duration-200 ease-out active:scale-[0.93] ${
        isActive ? "text-accent" : "text-foreground/85 hover:bg-surface-muted/70"
      }`}
    >
      {isActive && (
        <span
          aria-hidden="true"
          className="absolute top-0.5 h-0.5 w-5 rounded-full bg-accent"
        />
      )}
      {profile?.avatar_url ? (
        <span
          className={`inline-flex rounded-full ${
            isActive ? "ring-2 ring-accent/70" : "ring-1 ring-border"
          }`}
        >
          <Avatar
            src={profile.avatar_url}
            name={profile.display_name || username || "Profile"}
            size="xs"
          />
        </span>
      ) : (
        <User
          className={`h-4.5 w-4.5 transition-colors ${
            isActive ? "text-accent" : "text-muted"
          }`}
          aria-hidden="true"
        />
      )}
      <span className="truncate">Profile</span>
    </Link>
  );
}
