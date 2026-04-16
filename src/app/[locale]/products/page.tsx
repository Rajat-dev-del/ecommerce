import { ProductsGrid } from "@/components/ProductsGrid";
import { SearchInput } from "@/components/SearchInput";

/**
 * Products page component.
 *
 * Server Component that renders all products from the DummyJSON API
 * in a responsive card grid with skeleton loading state and pagination.
 * Data is revalidated every 5 minutes.
 *
 * @returns The full products listing page UI.
 */
export default async function ProductsPage({
  params,
  searchParams,
}: Readonly<{
  params: Promise<{ locale: string }>;
  searchParams: Promise<{
    q?: string;
    id?: string;
    limit?: string;
    skip?: string;
  }>;
}>) {
  const { locale } = await params;
  const { q, id, limit = "12", skip = "0" } = await searchParams;

  return (
    <main className="mx-auto w-full px-6 py-10 bg-white bg-white">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Products</h1>
        <p className="mt-2 text-slate-600">
          Browse product data from DummyJSON API.
        </p>
      </header>

      <SearchInput />

      <ProductsGrid
        locale={locale}
        query={q}
        id={id}
        limit={parseInt(limit, 10)}
        skip={parseInt(skip, 10)}
      />
    </main>
  );
}
