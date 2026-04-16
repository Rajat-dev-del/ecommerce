import Link from "next/link";
import Image from "next/image";
import type { Product, ProductsResponse } from "@/interface/products";

/**
 * Fetches the full product list from the DummyJSON API.
 *
 * Results are revalidated every 5 minutes via Next.js incremental static
 * regeneration. Any network or non-OK HTTP error is caught and rethrown
 * as a user-friendly error with the original cause attached.
 *
 * @returns A promise that resolves to an array of {@link Product} objects.
 * @throws {Error} When the fetch fails or the API returns a non-2xx status.
 */
async function getProducts(): Promise<Product[]> {
  try {
    const response = await fetch('https://dummyjson.com/products', {
      next: { revalidate: 300 },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch products: ${response.status}`);
    }

    const data = (await response.json()) as ProductsResponse;
    return data.products;
  } catch (error) {
    throw new Error('Unable to load products right now', { cause: error });
  }
}

/**
 * Products page component.
 *
 * Server Component that fetches and renders all products from the DummyJSON
 * API in a responsive card grid. Data is revalidated every 5 minutes.
 *
 * @returns The full products listing page UI.
 */
export default async function ProductsPage({
  params,
}: Readonly<{
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;
  const products = await getProducts();

  return (
    <main className="mx-auto w-full max-w-6xl px-6 py-10">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Products</h1>
        <p className="mt-2 text-slate-600">Browse product data from DummyJSON API.</p>
      </header>

      <section className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((product) => (
          <article
            key={product.id}
            className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
          >
            <Link href={`/${locale}/products/${product.id}`} className="block">
              <Image
                src={product.thumbnail}
                alt={product.title}
                width={640}
                height={384}
                sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                className="h-48 w-full object-cover"
              />
              <div className="space-y-3 p-4">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="line-clamp-1 text-lg font-semibold text-slate-900">{product.title}</h2>
                  <span className="rounded bg-emerald-100 px-2 py-1 text-sm font-semibold text-emerald-700">
                    ${product.price}
                  </span>
                </div>

                <p className="line-clamp-2 text-sm text-slate-600">{product.description}</p>

                <div className="flex items-center justify-between text-sm text-slate-500">
                  <span>Category: {product.category}</span>
                  <span>Rating: {product.rating}</span>
                </div>

                {product.brand ? (
                  <p className="text-sm text-slate-500">Brand: {product.brand}</p>
                ) : null}
              </div>
            </Link>
          </article>
        ))}
      </section>
    </main>
  );
}
