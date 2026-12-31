import { ListOrdered, Plus, Sparkles } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { Avatar } from "@/components/avatar";
import { CuratorBadge } from "@/components/curator-badge";
import { LikeButton } from "@/components/like-button";
import { getAuthSession } from "@/lib/auth";
import { CURATED_CITY_GUIDES } from "@/lib/curated-guides";
import { getCachedPublicLists } from "@/lib/public-data";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Lists",
  description:
    "Explore community-ranked food lists and curated city guides on Slateline.",
};

async function ListsContent() {
  const [{ userId }, rawLists] = await Promise.all([
    getAuthSession(),
    getCachedPublicLists(36),
  ]);

  const supabase = await createClient();
  const listIds = rawLists.map((l) => l.id);
  const { data: likesData } =
    listIds.length > 0
      ? await supabase
          .from("list_likes")
          .select("list_id, user_id")
          .in("list_id", listIds)
      : { data: [] };

  const likeCounts = new Map<string, number>();
  const likedSet = new Set<string>();
  for (const row of likesData ?? []) {
    likeCounts.set(row.list_id, (likeCounts.get(row.list_id) ?? 0) + 1);
    if (userId && row.user_id === userId) likedSet.add(row.list_id);
  }

  const lists = rawLists
    .map((l) => ({
      ...l,
      likeCount: likeCounts.get(l.id) ?? 0,
      liked: likedSet.has(l.id),
    }))
    .sort((a, b) => b.likeCount - a.likeCount);

  return (
    <div className="space-y-10">
      {/* Curated City Guides */}
      <section className="space-y-4">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">
          Curated Slateline City Guides
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {CURATED_CITY_GUIDES.map((guide) => (
            <Link
              key={guide.id}
              href={guide.href}
              className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-surface transition-colors hover:border-border-strong"
            >
              <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-border bg-surface-muted">
                <Image
                  src={guide.imageSrc}
                  alt={guide.imageAlt}
                  fill
                  quality={82}
                  sizes="(max-width: 640px) 100vw, 33vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent"
                />
                <div className="absolute inset-x-0 bottom-0 p-4 text-[#FFFDF9]">
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-[#F6C978]">
                    <Sparkles className="h-3 w-3" aria-hidden="true" />
                    {guide.cityLabel}
                  </span>
                  <h3 className="mt-0.5 font-display text-base font-semibold leading-snug">
                    {guide.title}
                  </h3>
                </div>
              </div>
              <div className="space-y-1.5 p-4">
                <p className="text-xs leading-relaxed text-muted">
                  {guide.subtitle}
                </p>
                <p className="truncate text-[11px] font-medium text-foreground/80">
                  {guide.spotsHint.join(" · ")}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Community Lists */}
      <section className="space-y-4">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">
          Community Ranked Lists ({lists.length})
        </h2>

        {lists.length === 0 ? (
          <div className="rounded-2xl border border-border bg-surface px-6 py-12 text-center">
            <ListOrdered
              className="mx-auto mb-3 h-5 w-5 text-muted"
              aria-hidden="true"
            />
            <p className="text-sm font-medium text-foreground">
              No community lists published yet
            </p>
            <p className="mt-1 text-xs text-muted">
              Rank your top biryanis, dosas, or cafés and share the link.
            </p>
            <Link
              href="/lists/new"
              className="mt-4 inline-flex min-h-11 items-center gap-1.5 rounded-full bg-accent px-5 text-xs font-medium text-accent-fg hover:bg-accent-hover sm:min-h-9"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Create a list
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {lists.map((list) => (
              <article
                key={list.id}
                className="flex flex-col justify-between gap-3 rounded-xl border border-border bg-surface p-5"
              >
                <Link
                  href={
                    list.author
                      ? `/u/${list.author.username}/list/${list.slug}`
                      : "/lists"
                  }
                  className="space-y-1.5"
                >
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-accent-soft-fg">
                    <ListOrdered className="h-3 w-3" aria-hidden="true" />
                    Ranked List
                  </span>
                  <h3 className="break-words text-base font-semibold text-foreground hover:text-accent">
                    {list.title}
                  </h3>
                  <p className="text-xs text-muted">
                    {list.itemCount}{" "}
                    {list.itemCount === 1 ? "dish ranked" : "dishes ranked"}
                  </p>
                </Link>

                <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
                  {list.author && (
                    <div className="flex min-w-0 items-center gap-1.5">
                      <Link
                        href={`/u/${list.author.username}`}
                        className="inline-flex min-w-0 items-center gap-1.5 text-xs text-muted hover:text-foreground"
                      >
                        <Avatar
                          src={list.author.avatar_url}
                          name={list.author.display_name || list.author.username}
                          size="xs"
                        />
                        <span className="truncate">@{list.author.username}</span>
                      </Link>
                      <CuratorBadge badge={list.author.curator_badge} compact />
                    </div>
                  )}
                  <LikeButton
                    targetType="list"
                    targetId={list.id}
                    initialCount={list.likeCount}
                    initialLiked={list.liked}
                    currentUserId={userId}
                    redirectPath="/lists"
                  />
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default function ListsPage() {
  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-6">
        <div className="space-y-1.5">
          <h1 className="font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Lists
          </h1>
          <p className="max-w-xl text-sm leading-relaxed text-muted sm:text-base">
            Curated city guides and ranked dish lists from the community.
          </p>
        </div>
        <Link
          href="/lists/new"
          className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-accent px-5 text-sm font-medium text-accent-fg transition-colors hover:bg-accent-hover sm:min-h-10"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Create a list
        </Link>
      </header>

      <Suspense
        fallback={
          <div className="h-64 rounded-2xl border border-border bg-surface" />
        }
      >
        <ListsContent />
      </Suspense>
    </div>
  );
}
