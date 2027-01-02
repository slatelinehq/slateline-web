import { MapPin, Pencil, RotateCcw } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Avatar } from "@/components/avatar";
import { CuratorBadge } from "@/components/curator-badge";
import { DeleteEntryButton } from "@/components/delete-entry-button";
import { FavoriteToggleButton } from "@/components/favorite-toggle-button";
import { LikeButton } from "@/components/like-button";
import { StarDisplay } from "@/components/star-display";
import { WishlistButton } from "@/components/wishlist-button";
import { formatInr, formatLoggedDate } from "@/lib/validators";

export type FoodFeedItem = {
  id: string;
  user_id: string;
  rating: number | null;
  review: string | null;
  logged_date: string;
  created_at: string;
  is_revisit?: boolean;
  profile: {
    username: string;
    display_name: string | null;
    avatar_url?: string | null;
    curator_badge?: string | null;
  } | null;
  food: {
    dish_name: string;
    price_inr: number | null;
    photo_url: string | null;
    tags: string[] | null;
    place: {
      id: string;
      name: string;
      area: string | null;
      city: string;
    } | null;
  } | null;
};

export function EntryCard({
  entry,
  showAuthor = true,
  showSpot = true,
  currentUserId = null,
  isMutualFriend = false,
  likeCount = 0,
  initialLiked = false,
  showLike = true,
  initialWishlistId = null,
  showWishlist = true,
  showFavoriteToggle = false,
  initialIsFavorite = false,
  redirectPath = "/",
}: {
  entry: FoodFeedItem;
  showAuthor?: boolean;
  showSpot?: boolean;
  currentUserId?: string | null;
  isMutualFriend?: boolean;
  likeCount?: number;
  initialLiked?: boolean;
  showLike?: boolean;
  initialWishlistId?: string | null;
  showWishlist?: boolean;
  showFavoriteToggle?: boolean;
  initialIsFavorite?: boolean;
  redirectPath?: string;
}) {
  const dishName = entry.food?.dish_name ?? "Untitled dish";
  const place = entry.food?.place;
  const locationParts = [place?.area, place?.city].filter(Boolean);
  const locationText = locationParts.join(", ");
  const tags = entry.food?.tags ?? [];
  const isOwner = Boolean(currentUserId && currentUserId === entry.user_id);

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-border bg-surface transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-accent/50 hover:shadow-sm">
      {entry.food?.photo_url && (
        <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-border bg-surface-muted">
          <Image
            src={entry.food.photo_url}
            alt={dishName}
            fill
            quality={82}
            sizes="(max-width: 640px) 100vw, 680px"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </div>
      )}

      <div className="flex flex-1 flex-col gap-3 p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <h3 className="break-words font-display text-lg font-semibold leading-snug tracking-tight text-foreground">
                {dishName}
              </h3>
              {entry.is_revisit && (
                <span
                  title="Revisit"
                  className="inline-flex shrink-0 items-center gap-1 rounded-full border border-accent/30 bg-accent-soft px-2 py-0.5 text-[10px] font-semibold text-accent-soft-fg"
                >
                  <RotateCcw className="h-2.5 w-2.5" aria-hidden="true" />
                  Revisit
                </span>
              )}
            </div>
            {showSpot && place && (
              <Link
                href={`/spot/${place.id}`}
                className="inline-flex max-w-full flex-wrap items-center gap-1 text-sm text-muted transition-colors hover:text-accent"
              >
                <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="break-words font-medium text-foreground/90 underline-offset-2 hover:underline">
                  {place.name}
                </span>
                {locationText && (
                  <span className="break-words">· {locationText}</span>
                )}
              </Link>
            )}
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-1.5">
            {entry.rating !== null && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-muted px-2.5 py-1 text-xs font-semibold text-foreground">
                <StarDisplay
                  rating={Number(entry.rating)}
                  size="sm"
                  idPrefix={entry.id}
                />
                <span>{Number(entry.rating).toFixed(1)}</span>
              </span>
            )}
            {entry.food?.price_inr !== null &&
              entry.food?.price_inr !== undefined && (
                <span className="rounded-full border border-border bg-surface-muted px-2.5 py-1 text-xs font-medium text-foreground">
                  {formatInr(entry.food.price_inr)}
                </span>
              )}
          </div>
        </div>

        {entry.review && (
          <p className="break-words text-sm leading-relaxed text-foreground/90">
            {entry.review}
          </p>
        )}

        {tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {tags.map((tag) => (
              <span
                key={tag}
                className="rounded-md border border-border bg-surface-muted px-2 py-0.5 text-xs text-muted"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs text-muted">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            {showAuthor && entry.profile ? (
              <>
                <Link
                  href={`/u/${entry.profile.username}`}
                  className="inline-flex min-w-0 max-w-full items-center gap-2 font-medium text-foreground transition-colors hover:text-accent"
                >
                  <Avatar
                    src={entry.profile.avatar_url}
                    name={entry.profile.display_name || entry.profile.username}
                    size="xs"
                  />
                  <span className="truncate">
                    {entry.profile.display_name || entry.profile.username}{" "}
                    <span className="font-normal text-muted">
                      @{entry.profile.username}
                    </span>
                  </span>
                </Link>
                <CuratorBadge badge={entry.profile.curator_badge} compact />
                {isMutualFriend && (
                  <span className="shrink-0 rounded-full border border-accent/30 bg-accent-soft px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-accent-soft-fg">
                    Friend
                  </span>
                )}
              </>
            ) : (
              <time dateTime={entry.logged_date}>
                {formatLoggedDate(entry.logged_date)}
              </time>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {showLike && (
              <LikeButton
                targetType="entry"
                targetId={entry.id}
                initialCount={likeCount}
                initialLiked={initialLiked}
                currentUserId={currentUserId}
                redirectPath={redirectPath}
              />
            )}
            {showWishlist && !isOwner && place && (
              <WishlistButton
                placeId={place.id}
                dishName={entry.food?.dish_name ?? null}
                priceInr={entry.food?.price_inr ?? null}
                initialWishlistId={initialWishlistId}
                currentUserId={currentUserId}
                redirectPath={redirectPath}
                variant="compact"
              />
            )}
            {showFavoriteToggle && isOwner && currentUserId && (
              <FavoriteToggleButton
                entryId={entry.id}
                userId={currentUserId}
                initialIsFavorite={initialIsFavorite}
              />
            )}
            {showAuthor && (
              <time dateTime={entry.logged_date}>
                {formatLoggedDate(entry.logged_date)}
              </time>
            )}
            {isOwner && (
              <>
                {place && (
                  <Link
                    href={`/log?spot=${place.id}&dish=${encodeURIComponent(
                      dishName
                    )}&price=${entry.food?.price_inr ?? ""}&revisit=1`}
                    aria-label={`Log revisit of ${dishName}`}
                    className="inline-flex min-h-11 items-center gap-1 rounded-full border border-transparent px-2.5 text-xs font-medium text-muted transition-colors hover:border-accent/30 hover:bg-accent-soft hover:text-accent-soft-fg sm:min-h-7 sm:px-2"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Revisit</span>
                  </Link>
                )}
                <Link
                  href={`/log?edit=${entry.id}`}
                  aria-label={`Edit ${dishName}`}
                  className="inline-flex min-h-11 items-center gap-1 rounded-full border border-transparent px-2.5 text-xs font-medium text-muted transition-colors hover:border-border hover:bg-surface-muted hover:text-foreground sm:min-h-7 sm:px-2"
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Edit</span>
                </Link>
                <DeleteEntryButton
                  entryId={entry.id}
                  userId={entry.user_id}
                  photoUrl={entry.food?.photo_url ?? null}
                />
              </>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
