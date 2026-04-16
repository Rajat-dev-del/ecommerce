import Link from "next/link";
import Image from "next/image";
import { Suspense } from "react";
import type { Product, ProductsResponse } from "@/interface/products";
import { ProductCardSkeleton } from "./ProductCardSkeleton";
import { Pagination } from "./Pagination";
import { ProductCard } from "./ProductCard";

interface PaginatedProducts {
  products: Product[];
  total: number;
  skip: number;
  limit: number;
}

/**
 * Fetches products from the DummyJSON API with pagination support.
 *
 * If a product ID is provided, fetches that specific product.
 * If a search query is provided, fetches from the search endpoint.
 * Otherwise, fetches the full product list.
 * Results are revalidated every 5 minutes via Next.js incremental static regeneration.
 *
 * @param query - Optional search query string
 * @param id - Optional product ID for single product fetch
 * @param limit - Optional limit for pagination (default: 12, 0 = all items)
 * @param skip - Optional skip for pagination (default: 0)
 * @returns A promise that resolves to paginated products and pagination info.
 * @throws {Error} When the fetch fails or the API returns a non-2xx status.
 */
async function getProducts(
  query?: string,
  id?: string,
  limit: number = 12,
  skip: number = 0,
): Promise<PaginatedProducts> {
  try {
    let url: string;

    if (id) {
      // Fetch single product by ID
      url = `https://dummyjson.com/products/${id}`;
    } else if (query) {
      // Search products with pagination
      const paginationParams =
        limit === 0 ? "" : `&limit=${limit}&skip=${skip}`;
      url = `https://dummyjson.com/products/search?q=${encodeURIComponent(query)}${paginationParams}`;
    } else {
      // Fetch all products with pagination
      const paginationParams =
        limit === 0 ? "" : `?limit=${limit}&skip=${skip}`;
      url = `https://dummyjson.com/products${paginationParams}`;
    }

    const response = await fetch(url, {
      next: { revalidate: 300 },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch products: ${response.status}`);
    }

    const data = await response.json();

    // Handle single product response (when fetching by ID)
    if (id && data.id) {
      return {
        products: [data as Product],
        total: 1,
        skip: 0,
        limit: 1,
      };
    }

    // Handle paginated response
    const responseData = data as ProductsResponse;
    return {
      products: responseData.products || [],
      total: responseData.total || 0,
      skip: responseData.skip || 0,
      limit: responseData.limit || 12,
    };
  } catch (error) {
    throw new Error("Unable to load products right now", { cause: error });
  }
}

/**
 * Products grid component with loading state.
 */
async function ProductsContent({
  locale,
  query,
  id,
  limit = 12,
  skip = 0,
}: {
  locale: string;
  query?: string;
  id?: string;
  limit?: number;
  skip?: number;
}) {
  const result = await getProducts(query, id, limit, skip);

  if (result.products.length === 0) {
    return (
      <div className="flex items-center justify-center rounded-lg border border-slate-200 bg-slate-50 py-12">
        <p className="text-slate-600">
          {query ? `No products found for "${query}"` : "No products available"}
        </p>
      </div>
    );
  }

  return (
    <>
      <section className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {result.products.map((product) => (
          <ProductCard key={product.id} product={product} locale={locale} />
        ))}
      </section>

      {/* Show pagination only if there are multiple pages and no single product selected */}
      {!id && result.total > limit && (
        <Pagination
          total={result.total}
          limit={result.limit}
          skip={result.skip}
        />
      )}
    </>
  );
}

/**
 * Products section with Suspense boundary and skeleton loading state.
 */
export function ProductsGrid({
  locale,
  query,
  id,
  limit = 12,
  skip = 0,
}: {
  locale: string;
  query?: string;
  id?: string;
  limit?: number;
  skip?: number;
}) {
  return (
    <Suspense
      fallback={
        <section className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 12 }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </section>
      }
    >
      <ProductsContent
        locale={locale}
        query={query}
        id={id}
        limit={limit}
        skip={skip}
      />
    </Suspense>
  );
}
