import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ProductDetail } from "@/interface/products";
import Review from "@/components/Review";

/**
 * Fetches a single product by id from the DummyJSON API.
 *
 * @param productId - Product identifier from the dynamic route segment.
 * @returns A promise resolving to the matching product detail payload.
 * @throws {Error} When the API request fails for reasons other than 404.
 */
async function getProduct(productId: string): Promise<ProductDetail> {
  try {
    const response = await fetch(`https://dummyjson.com/products/${productId}`, {
      next: { revalidate: 300 },
    });

    if (response.status === 404) {
      notFound();
    }

    if (!response.ok) {
      throw new Error(`Failed to fetch product: ${response.status}`);
    }

    return (await response.json()) as ProductDetail;
  } catch (error) {
    throw new Error("Unable to load this product right now", { cause: error });
  }
}

/**
 * Product detail page component.
 *
 * Renders a single product using the dynamic route parameter and presents the
 * main product image, pricing, rating, stock, and supporting details.
 *
 * @param props - Route params provided by the App Router.
 * @returns The product detail page UI.
 */
export default async function ProductDetailPage({
  params,
}: Readonly<{
  params: Promise<{ id: string; locale: string }>;
}>) {
  const { id, locale } = await params;
  const product = await getProduct(id);
  const galleryImages = product.images?.length ? product.images : [product.thumbnail];

  return (
    <main className="mx-auto w-full max-w-6xl px-6 py-10">
      <Link
        href={`/${locale}/products`}
        className="inline-flex items-center text-sm font-medium text-cyan-700 transition hover:text-cyan-900"
      >
        Back to products
      </Link>

      <p className="mt-3 text-sm text-slate-500">Product ID: {product.id}</p>

      <section className="mt-6 grid gap-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:grid-cols-[1.15fr_1fr] lg:p-8">
        <div className="overflow-hidden rounded-2xl bg-slate-100">
          <Image
            src={galleryImages[0]}
            alt={product.title}
            width={960}
            height={960}
            sizes="(min-width: 1024px) 55vw, 100vw"
            className="h-full w-full object-cover"
            priority
          />
        </div>

        <div className="flex flex-col justify-between gap-6">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-cyan-700">
              {product.category}
            </p>
            <h1 className="mt-3 text-4xl font-black text-slate-900">{product.title}</h1>
            <p className="mt-4 text-base leading-7 text-slate-600">{product.description}</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl bg-emerald-50 p-4">
              <p className="text-sm text-emerald-700">Price</p>
              <p className="mt-1 text-3xl font-bold text-emerald-800">${product.price}</p>
            </div>

            <div className="rounded-2xl bg-amber-50 p-4">
              <p className="text-sm text-amber-700">Rating</p>
              <p className="mt-1 text-3xl font-bold text-amber-800">{product.rating}</p>
            </div>

            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-sm text-slate-500">Brand</p>
              <p className="mt-1 text-lg font-semibold text-slate-900">{product.brand ?? "Unknown"}</p>
            </div>

            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-sm text-slate-500">Stock</p>
              <p className="mt-1 text-lg font-semibold text-slate-900">{product.stock ?? "N/A"}</p>
            </div>

            <div className="rounded-2xl bg-slate-50 p-4 sm:col-span-2">
              <p className="text-sm text-slate-500">Discount</p>
              <p className="mt-1 text-lg font-semibold text-slate-900">
                {product.discountPercentage ? `${product.discountPercentage}% off` : "No active discount"}
              </p>
            </div>

            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-sm text-slate-500">SKU</p>
              <p className="mt-1 text-lg font-semibold text-slate-900">{product.sku ?? "N/A"}</p>
            </div>

            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-sm text-slate-500">Weight</p>
              <p className="mt-1 text-lg font-semibold text-slate-900">{product.weight ?? "N/A"}</p>
            </div>

            <div className="rounded-2xl bg-slate-50 p-4 sm:col-span-2">
              <p className="text-sm text-slate-500">Availability Status</p>
              <p className="mt-1 text-lg font-semibold text-slate-900">
                {product.availabilityStatus ?? "Unknown"}
              </p>
            </div>

            <div className="rounded-2xl bg-slate-50 p-4 sm:col-span-2">
              <p className="text-sm text-slate-500">Tags</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {product.tags?.length ? (
                  product.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-cyan-200 bg-cyan-50 px-3 py-1 text-xs font-medium text-cyan-700"
                    >
                      {tag}
                    </span>
                  ))
                ) : (
                  <span className="text-sm text-slate-600">No tags available</span>
                )}
              </div>
            </div>

            <div className="rounded-2xl bg-slate-50 p-4 sm:col-span-2">
              <p className="text-sm text-slate-500">Dimensions</p>
              <p className="mt-1 text-lg font-semibold text-slate-900">
                Width: {product.dimensions?.width ?? "N/A"} | Height: {product.dimensions?.height ?? "N/A"} |
                Depth: {product.dimensions?.depth ?? "N/A"}
              </p>
            </div>

            <div className="rounded-2xl bg-slate-50 p-4 sm:col-span-2">
              <p className="text-sm text-slate-500">Warranty Information</p>
              <p className="mt-1 text-lg font-semibold text-slate-900">
                {product.warrantyInformation ?? "No warranty information available"}
              </p>
            </div>

            <div className="rounded-2xl bg-slate-50 p-4 sm:col-span-2">
              <p className="text-sm text-slate-500">Shipping Information</p>
              <p className="mt-1 text-lg font-semibold text-slate-900">
                {product.shippingInformation ?? "No shipping information available"}
              </p>
            </div>

            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-sm text-slate-500">Minimum Order Quantity</p>
              <p className="mt-1 text-lg font-semibold text-slate-900">
                {product.minimumOrderQuantity ?? "N/A"}
              </p>
            </div>

            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-sm text-slate-500">Return Policy</p>
              <p className="mt-1 text-lg font-semibold text-slate-900">{product.returnPolicy ?? "N/A"}</p>
            </div>

            <div className="rounded-2xl bg-slate-50 p-4 sm:col-span-2">
              <p className="text-sm text-slate-500">Meta</p>
              <div className="mt-1 space-y-1 text-sm text-slate-700">
                <p>Created At: {product.meta?.createdAt ?? "N/A"}</p>
                <p>Updated At: {product.meta?.updatedAt ?? "N/A"}</p>
                <p>Barcode: {product.meta?.barcode ?? "N/A"}</p>
              </div>
              {product.meta?.qrCode ? (
                <div className="mt-3">
                  <Image
                    src={product.meta.qrCode}
                    alt={`${product.title} qr code`}
                    width={96}
                    height={96}
                    className="rounded-md border border-slate-200"
                  />
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-2xl font-bold text-slate-900">Images</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {galleryImages.map((imageUrl, index) => (
            <div key={`${imageUrl}-${index}`} className="overflow-hidden rounded-xl border border-slate-200">
              <Image
                src={imageUrl}
                alt={`${product.title} image ${index + 1}`}
                width={480}
                height={320}
                sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
                className="h-48 w-full object-cover"
              />
            </div>
          ))}
        </div>
      </section>

      <Review reviews={product.reviews} />
    </main>
  );
}