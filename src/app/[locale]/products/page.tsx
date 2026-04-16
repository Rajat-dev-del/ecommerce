type Product = {
  id: number;
  title: string;
  description: string;
  price: number;
  rating: number;
  thumbnail: string;
  category: string;
  brand?: string;
};

type ProductsResponse = {
  products: Product[];
};

async function getProducts(): Promise<Product[]> {
  const response = await fetch('https://dummyjson.com/products', {
    next: { revalidate: 300 },
  });

  if (!response.ok) {
    throw new Error('Failed to fetch products');
  }

  const data = (await response.json()) as ProductsResponse;
  return data.products;
}

export default async function ProductsPage() {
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
            <img
              src={product.thumbnail}
              alt={product.title}
              className="h-48 w-full object-cover"
              loading="lazy"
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
          </article>
        ))}
      </section>
    </main>
  );
}
