"use client";

import { useRouter, useSearchParams } from "next/navigation";

interface PaginationProps {
  total: number;
  limit: number;
  skip: number;
}

/**
 * Pagination component for navigating through product pages.
 * Uses URL search params to maintain state: ?limit=10&skip=0
 */
export function Pagination({ total, limit, skip }: PaginationProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Calculate pagination info
  const currentPage = Math.floor(skip / limit) + 1;
  const totalPages = Math.ceil(total / limit);
  const hasNextPage = skip + limit < total;
  const hasPrevPage = skip > 0;

  const handleLimitChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newLimit = parseInt(e.target.value, 10);
    const params = new URLSearchParams(searchParams);
    params.set("limit", newLimit.toString());
    params.set("skip", "0");
    router.push(`?${params.toString()}`);
  };

  const handlePageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const page = parseInt(e.target.value, 10);
    const newSkip = (page - 1) * limit;
    const params = new URLSearchParams(searchParams);
    params.set("skip", newSkip.toString());
    params.set("limit", limit.toString());
    router.push(`?${params.toString()}`);
  };

  const handlePrevPage = () => {
    const newSkip = Math.max(0, skip - limit);
    const params = new URLSearchParams(searchParams);
    params.set("skip", newSkip.toString());
    params.set("limit", limit.toString());
    router.push(`?${params.toString()}`);
  };

  const handleNextPage = () => {
    if (hasNextPage) {
      const newSkip = skip + limit;
      const params = new URLSearchParams(searchParams);
      params.set("skip", newSkip.toString());
      params.set("limit", limit.toString());
      router.push(`?${params.toString()}`);
    }
  };

  return (
    <div className="flex flex-col gap-4 border-t border-slate-200 py-6">
      {/* Top Row: Items Per Page and Items Info */}
      <div className="flex items-center justify-between gap-4">
        {/* Items Per Page Dropdown */}
        <div className="flex items-center gap-2">
          <label
            htmlFor="limit-select"
            className="text-sm font-medium text-slate-700"
          >
            Items per page:
          </label>
          <select
            id="limit-select"
            value={limit}
            onChange={handleLimitChange}
            className="rounded border border-slate-300 px-3 py-1 text-sm text-slate-900 transition hover:border-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
          >
            <option value={6}>6</option>
            <option value={12}>12</option>
            <option value={24}>24</option>
            <option value={50}>50</option>
          </select>
        </div>

        {/* Items Range Info */}
        <p className="text-sm text-slate-600">
          <span className="font-semibold">
            {skip + 1}-{Math.min(skip + limit, total)}
          </span>{" "}
          of <span className="font-semibold">{total}</span> items
        </p>

        {/* Page Selector Dropdown */}
        <div className="flex items-center gap-2">
          <select
            value={currentPage}
            onChange={handlePageChange}
            className="rounded border border-slate-300 px-3 py-1 text-sm text-slate-900 transition hover:border-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
          >
            {Array.from({ length: totalPages }, (_, i) => (
              <option key={i + 1} value={i + 1}>
                {i + 1}
              </option>
            ))}
          </select>
          <span className="text-sm text-slate-600">
            of <span className="font-semibold">{totalPages}</span> pages
          </span>
        </div>
      </div>

      {/* Bottom Row: Previous/Next Buttons and Page Numbers */}
      <div className="flex items-center justify-center gap-2">
        <button
          onClick={handlePrevPage}
          disabled={!hasPrevPage}
          className="rounded border border-slate-300 px-3 py-2 text-slate-700 transition disabled:cursor-not-allowed disabled:opacity-50 hover:enabled:bg-slate-100"
          aria-label="Previous page"
        >
          ← Previous
        </button>

        {/* Page Numbers */}
        <div className="flex gap-1">
          {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
            const page = i + 1;
            const isCurrentPage = page === currentPage;
            return (
              <button
                key={page}
                onClick={() =>
                  handlePageChange({
                    target: { value: page.toString() },
                  } as React.ChangeEvent<HTMLSelectElement>)
                }
                className={`rounded px-3 py-2 text-sm font-medium transition ${
                  isCurrentPage
                    ? "bg-blue-600 text-white"
                    : "border border-slate-300 text-slate-700 hover:bg-slate-100"
                }`}
              >
                {page}
              </button>
            );
          })}
          {totalPages > 7 && (
            <span className="px-2 py-2 text-slate-400">...</span>
          )}
        </div>

        <button
          onClick={handleNextPage}
          disabled={!hasNextPage}
          className="rounded border border-slate-300 px-3 py-2 text-slate-700 transition disabled:cursor-not-allowed disabled:opacity-50 hover:enabled:bg-slate-100"
          aria-label="Next page"
        >
          Next →
        </button>
      </div>
    </div>
  );
}
