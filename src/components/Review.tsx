import type { ReviewProps } from "@/interface/products";

/**
 * Renders the review list section for a product detail page.
 *
 * @param props - Component props.
 * @returns A review section containing all reviews or an empty-state message.
 */
export default function Review({ reviews }: Readonly<ReviewProps>) {
  if (!reviews?.length) {
    return (
      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-2xl font-bold text-slate-900">Reviews</h2>
        <p className="mt-2 text-slate-600">No reviews available for this product.</p>
      </section>
    );
  }

  return (
    <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-2xl font-bold text-slate-900">Reviews</h2>
      <div className="mt-5 grid gap-4">
        {reviews.map((review, index) => {
          const uniqueKey = [
            review.reviewerEmail ?? "unknown",
            review.date ?? "no-date",
            review.rating ?? "no-rating",
            index,
          ].join("-");

          return (
            <article key={uniqueKey} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm font-semibold text-slate-900">{review.reviewerName ?? "Anonymous"}</p>
                <p className="text-sm text-amber-700">Rating: {review.rating ?? "N/A"}</p>
              </div>

              <p className="mt-2 text-sm text-slate-600">{review.comment ?? "No comment provided."}</p>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                <span>{review.reviewerEmail ?? "No email provided"}</span>
                <span>
                  {review.date
                    ? new Date(review.date).toLocaleDateString()
                    : "No review date"}
                </span>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
