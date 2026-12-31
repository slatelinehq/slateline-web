import { ListOrdered, MapPin } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { Avatar } from "@/components/avatar";
import { CopyLinkButton } from "@/components/copy-link-button";
import { CuratorBadge } from "@/components/curator-badge";
import { DeleteListButton } from "@/components/delete-list-button";
import { LikeButton } from "@/components/like-button";
import { StarDisplay } from "@/components/star-display";
import { getAuthSession } from "@/lib/auth";
import { getEditorialImageForDish } from "@/lib/editorial-images";
import { createPublicClient } from "@/lib/supabase/public";
import { createClient } from "@/lib/supabase/server";
import { formatInr, formatLoggedDate } from "@/lib/validators";

type ListPageProps = {
  params: Promise<{ username: string; slug: string }>;
};

export async function generateMetadata({
  params,
}: ListPageProps): Promise<Metadata> {
  const { username, slug } = await params;
  const normalizedUser = decodeURIComponent(username).trim().toLowerCase();
  const normalizedSlug = decodeURIComponent(slug).trim().toLowerCase();

  const supabase = createPublicClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("id, username")
    .eq("username", normalizedUser)
    .maybeSingle();

  if (!profile) notFound();

  const { data: list } = await supabase
    .from("lists")
    .select("id, title")
    .eq("user_id", profile.id)
    .eq("slug", normalizedSlug)
    .maybeSingle();

  if (!list) notFound();

  const { data: itemRows } = await supabase
    .from("list_items")
    .select(
      `
      id,
      entries (
        food_entries ( dish_name, photo_url )
      )
    `
    )
    .eq("list_id", list.id)
    .order("rank_order", { ascending: true });

  const itemCount = (itemRows ?? []).length;
  const firstRow = itemRows?.[0];
  const firstEntry = firstRow
    ? Array.isArray(firstRow.entries)
      ? firstRow.entries[0]
      : firstRow.entries
    : null;
  const firstFood = firstEntry
    ? Array.isArray(firstEntry.food_entries)
      ? firstEntry.food_entries[0]
      : firstEntry.food_entries
    : null;
  const coverUrl =
    firstFood?.photo_url ||
    getEditorialImageForDish(firstFood?.dish_name || list.title).src;
  const description = `Ranked food list by @${profile.username} · ${itemCount} ${
    itemCount === 1 ? "dish" : "dishes"
  } on Slateline.`;

  return {
    title: `${list.title} by @${profile.username}`,
    description,
    openGraph: {
      title: `${list.title} — by @${profile.username}`,
      description,
      images: [
        {
          url: coverUrl,
          width: 1200,
          height: 900,
          alt: list.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${list.title} — by @${profile.username}`,
      description,
      images: [coverUrl],
    },
  };
}

async function PublicListContent({ params }: ListPageProps) {
  await connection();
  const { username, slug } = await params;
  const normalizedUser = decodeURIComponent(username).trim().toLowerCase();
  const normalizedSlug = decodeURIComponent(slug).trim().toLowerCase();

  const supabase = await createClient();
  const [{ data: profile }, { userId }] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, username, display_name, avatar_url, curator_badge")
      .eq("username", normalizedUser)
      .maybeSingle(),
    getAuthSession(),
  ]);

  if (!profile) notFound();

  const { data: list } = await supabase
    .from("lists")
    .select("id, title, slug, created_at, user_id")
    .eq("user_id", profile.id)
    .eq("slug", normalizedSlug)
    .maybeSingle();

  if (!list) notFound();

  const [{ data: itemRows }, { data: likeRows }] = await Promise.all([
    supabase
      .from("list_items")
      .select(
        `
        id,
        rank_order,
        entries (
          id,
          rating,
          review,
          logged_date,
          food_entries (
            dish_name,
            price_inr,
            photo_url,
            tags,
            places (
              id,
              name,
              area,
              city
            )
          )
        )
      `
      )
      .eq("list_id", list.id)
      .order("rank_order", { ascending: true }),
    supabase
      .from("list_likes")
      .select("user_id")
      .eq("list_id", list.id),
  ]);

  const listLikeCount = (likeRows ?? []).length;
  const userLikedList = Boolean(
    userId && (likeRows ?? []).some((row) => row.user_id === userId)
  );

  const isOwner = Boolean(userId && userId === list.user_id);
  const displayName = profile.display_name || profile.username;
  const listPath = `/u/${profile.username}/list/${list.slug}`;

  const rankedItems = (itemRows ?? []).map((row) => {
    const entry = Array.isArray(row.entries) ? row.entries[0] : row.entries;
    const food = entry
      ? Array.isArray(entry.food_entries)
        ? entry.food_entries[0]
        : entry.food_entries
      : null;
    const place = food
      ? Array.isArray(food.places)
        ? food.places[0]
        : food.places
      : null;

    return {
      id: row.id,
      rank: row.rank_order,
      entry,
      food,
      place,
    };
  });

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6">
      <section className="space-y-4 rounded-2xl border border-border bg-surface p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 space-y-2">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-accent/30 bg-accent-soft px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-accent-soft-fg">
              <ListOrdered className="h-3 w-3" aria-hidden="true" />
              Ranked List
            </div>
            <h1 className="break-words font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              {list.title}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <LikeButton
              targetType="list"
              targetId={list.id}
              initialCount={listLikeCount}
              initialLiked={userLikedList}
              currentUserId={userId}
              redirectPath={listPath}
              size="md"
            />
            <CopyLinkButton path={listPath} label="Copy list link" size="sm" />
            {isOwner && (
              <DeleteListButton
                listId={list.id}
                userId={list.user_id}
                username={profile.username}
              />
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 border-t border-border pt-4 text-sm text-muted">
          <Link
            href={`/u/${profile.username}`}
            className="inline-flex items-center gap-2 font-medium text-foreground hover:text-accent"
          >
            <Avatar src={profile.avatar_url} name={displayName} size="xs" />
            <span>{displayName}</span>
            <span className="font-mono text-xs font-normal text-muted">
              @{profile.username}
            </span>
          </Link>
          <CuratorBadge badge={profile.curator_badge} compact />
          <span>·</span>
          <span>
            {rankedItems.length}{" "}
            {rankedItems.length === 1 ? "dish" : "dishes"}
          </span>
        </div>
      </section>

      {rankedItems.length === 0 ? (
        <div className="rounded-2xl border border-border bg-surface px-6 py-12 text-center">
          <p className="text-sm font-medium text-foreground">
            This list has no dishes yet
          </p>
        </div>
      ) : (
        <ol className="space-y-3">
          {rankedItems.map((item) => (
            <li
              key={item.id}
              className="flex items-start gap-4 rounded-2xl border border-border bg-surface p-4 sm:p-5"
            >
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-accent/30 bg-accent-soft font-mono text-sm font-semibold text-accent-soft-fg">
                #{item.rank}
              </span>

              {item.food?.photo_url && (
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-border bg-surface-muted sm:h-20 sm:w-20">
                  <Image
                    src={item.food.photo_url}
                    alt={item.food.dish_name}
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                </div>
              )}

              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h2 className="break-words text-base font-semibold text-foreground">
                      {item.food?.dish_name ?? "Dish"}
                    </h2>
                    {item.place && (
                      <Link
                        href={`/spot/${item.place.id}`}
                        className="mt-0.5 inline-flex max-w-full flex-wrap items-center gap-1 text-xs text-muted hover:text-accent"
                      >
                        <MapPin
                          className="h-3 w-3 shrink-0 text-accent"
                          aria-hidden="true"
                        />
                        <span className="break-words font-medium text-foreground/90 underline-offset-2 hover:underline">
                          {item.place.name}
                        </span>
                        {(item.place.area || item.place.city) && (
                          <span>
                            ·{" "}
                            {[item.place.area, item.place.city]
                              .filter(Boolean)
                              .join(", ")}
                          </span>
                        )}
                      </Link>
                    )}
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                    {item.entry?.rating !== null &&
                      item.entry?.rating !== undefined && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-border bg-surface-muted px-2.5 py-0.5 text-xs font-semibold text-foreground">
                          <StarDisplay
                            rating={Number(item.entry.rating)}
                            size="sm"
                            idPrefix={`list-${item.id}`}
                          />
                          {Number(item.entry.rating).toFixed(1)}
                        </span>
                      )}
                    {item.food?.price_inr !== null &&
                      item.food?.price_inr !== undefined && (
                        <span className="rounded-full border border-border bg-surface-muted px-2.5 py-0.5 text-xs font-medium text-foreground">
                          {formatInr(item.food.price_inr)}
                        </span>
                      )}
                  </div>
                </div>

                {item.entry?.review && (
                  <p className="break-words text-sm leading-relaxed text-foreground/85">
                    {item.entry.review}
                  </p>
                )}

                {item.entry?.logged_date && (
                  <p className="text-xs text-muted">
                    Logged {formatLoggedDate(item.entry.logged_date)}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

function ListSkeleton() {
  return (
    <div
      className="mx-auto h-72 w-full max-w-3xl rounded-2xl border border-border bg-surface p-6"
      aria-label="Loading ranked list"
      aria-busy="true"
    />
  );
}

export default function PublicListPage({ params }: ListPageProps) {
  return (
    <Suspense fallback={<ListSkeleton />}>
      <PublicListContent params={params} />
    </Suspense>
  );
}
