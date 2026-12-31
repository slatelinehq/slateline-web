import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { SettingsForm } from "@/components/settings-form";
import { getAuthSession } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Settings",
  description: "Update your Slateline avatar, handle, bio, and city.",
};

async function SettingsContent() {
  const { userId, email, profile } = await getAuthSession();

  if (!userId) {
    redirect("/login?next=/settings");
  }

  return (
    <SettingsForm
      userId={userId}
      email={email}
      initialProfile={{
        username: profile?.username ?? `user_${userId.slice(0, 8)}`,
        display_name: profile?.display_name ?? null,
        bio: profile?.bio ?? null,
        city: profile?.city ?? "Hyderabad",
        avatar_url: profile?.avatar_url ?? null,
        diet_preference: profile?.diet_preference ?? "all",
      }}
    />
  );
}

function SettingsSkeleton() {
  return (
    <div
      className="h-96 rounded-2xl border border-border bg-surface p-8"
      aria-label="Loading profile settings"
      aria-busy="true"
    />
  );
}

export default function SettingsPage() {
  return (
    <div className="mx-auto w-full max-w-2xl">
      <Suspense fallback={<SettingsSkeleton />}>
        <SettingsContent />
      </Suspense>
    </div>
  );
}
