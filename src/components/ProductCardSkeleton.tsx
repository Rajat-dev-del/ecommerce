/**
 * Skeleton loader for product cards with shimmer effect.
 * Displays while product data is loading.
 */
export function ProductCardSkeleton() {
  return (
    <article className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      {/* Image skeleton */}
      <div className="relative h-48 w-full bg-linear-to-r from-slate-200 via-slate-100 to-slate-200 bg-[length:200%_100%] animate-shimmer" />

      {/* Content skeleton */}
      <div className="space-y-3 p-4">
        {/* Title and price skeleton */}
        <div className="flex items-center justify-between gap-3">
          <div className="h-6 flex-1 rounded bg-linear-to-r from-slate-200 via-slate-100 to-slate-200 bg-[length:200%_100%] animate-shimmer" />
          <div className="h-6 w-16 rounded bg-linear-to-r from-slate-200 via-slate-100 to-slate-200 bg-[length:200%_100%] animate-shimmer" />
        </div>

        {/* Description skeleton */}
        <div className="space-y-2">
          <div className="h-4 rounded bg-linear-to-r from-slate-200 via-slate-100 to-slate-200 bg-[length:200%_100%] animate-shimmer" />
          <div className="h-4 w-5/6 rounded bg-linear-to-r from-slate-200 via-slate-100 to-slate-200 bg-[length:200%_100%] animate-shimmer" />
        </div>

        {/* Category and rating skeleton */}
        <div className="flex items-center justify-between gap-3 pt-2">
          <div className="h-4 flex-1 rounded bg-linear-to-r from-slate-200 via-slate-100 to-slate-200 bg-[length:200%_100%] animate-shimmer" />
          <div className="h-4 w-24 rounded bg-linear-to-r from-slate-200 via-slate-100 to-slate-200 bg-[length:200%_100%] animate-shimmer" />
        </div>

        {/* Brand skeleton */}
        <div className="h-4 w-1/2 rounded bg-linear-to-r from-slate-200 via-slate-100 to-slate-200 bg-[length:200%_100%] animate-shimmer" />
      </div>
    </article>
  );
}
