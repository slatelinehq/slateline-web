import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getAuthSession } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Food Diary",
  description: "Redirecting to your Food Diary on your Slateline profile.",
};

type DiaryPageProps = {
  searchParams: Promise<{
    year?: string | string[];
    month?: string | string[];
    minRating?: string | string[];
  }>;
};

async function DiaryRedirect({ searchParams }: DiaryPageProps) {
  const { userId, profile } = await getAuthSession();

  if (!userId) {
    redirect("/login?next=%2Fdiary");
  }

  if (!profile?.username) {
    redirect("/settings");
  }

  const resolved = await searchParams;
  const params = new URLSearchParams({ tab: "diary" });
  const rawYear = Array.isArray(resolved.year) ? resolved.year[0] : resolved.year;
  const rawMonth = Array.isArray(resolved.month)
    ? resolved.month[0]
    : resolved.month;
  const rawMinRating = Array.isArray(resolved.minRating)
    ? resolved.minRating[0]
    : resolved.minRating;

  if (rawYear?.trim()) params.set("year", rawYear.trim());
  if (rawMonth?.trim()) params.set("month", rawMonth.trim());
  if (rawMinRating?.trim()) params.set("minRating", rawMinRating.trim());

  redirect(`/u/${profile.username}?${params.toString()}`);
  return null;
}

export default function DiaryPage({ searchParams }: DiaryPageProps) {
  return (
    <Suspense
      fallback={
        <div
          className="h-48 rounded-2xl border border-border bg-surface"
          aria-label="Opening your Food Diary"
          aria-busy="true"
        />
      }
    >
      <DiaryRedirect searchParams={searchParams} />
    </Suspense>
  );
}
