/**
 * Represents a single product as returned by the DummyJSON Products API
 * (`GET https://dummyjson.com/products`).
 */
export interface Product {
  /** Unique numeric identifier for the product. */
  id: number;

  /** Human-readable product name. */
  title: string;

  /** Full prose description of the product. */
  description: string;

  /** Retail price in USD. */
  price: number;

  /** Aggregate customer rating (typically 0–5). */
  rating: number;

  /** URL of the product thumbnail image. */
  thumbnail: string;

  /** Category the product belongs to (e.g. "smartphones", "laptops"). */
  category: string;

  /**
   * Brand or manufacturer name.
   * May be absent for some product categories.
   */
  brand?: string;
}

/**
 * Detailed product shape returned by the DummyJSON single-product endpoint
 * (`GET https://dummyjson.com/products/:id`).
 */
export interface ProductDetail extends Product {
  /** Percentage discount currently applied to the retail price. */
  discountPercentage?: number;

  /** Number of units currently available in stock. */
  stock?: number;

  /** Product tags used for grouping and filtering. */
  tags?: string[];

  /** Stock keeping unit identifier used in catalog/inventory systems. */
  sku?: string;

  /** Product weight value as provided by the source API. */
  weight?: number;

  /** Physical dimensions of the product package/item. */
  dimensions?: ProductDimensions;

  /** Warranty information displayed to the customer. */
  warrantyInformation?: string;

  /** Shipping details shown for this product. */
  shippingInformation?: string;

  /** Availability label returned by the API (for example, "In Stock"). */
  availabilityStatus?: string;

  /** Customer reviews for this product. */
  reviews?: ProductReview[];

  /** Return policy text associated with the product. */
  returnPolicy?: string;

  /** Minimum quantity that can be ordered in a single purchase. */
  minimumOrderQuantity?: number;

  /** Additional metadata returned by the product API. */
  meta?: ProductMeta;

  /** Collection of product image URLs. */
  images?: string[];
}

/**
 * Width/height/depth detail for a product.
 */
export interface ProductDimensions {
  /** Product width value. */
  width?: number;

  /** Product height value. */
  height?: number;

  /** Product depth value. */
  depth?: number;
}

/**
 * Review entry returned in the `reviews` list of a product detail payload.
 */
export interface ProductReview {
  /** Numeric rating given by the reviewer. */
  rating?: number;

  /** Text comment provided by the reviewer. */
  comment?: string;

  /** ISO timestamp indicating when the review was submitted. */
  date?: string;

  /** Reviewer's display name. */
  reviewerName?: string;

  /** Reviewer's e-mail address. */
  reviewerEmail?: string;
}

/**
 * Miscellaneous metadata for a product item.
 */
export interface ProductMeta {
  /** ISO timestamp for product creation. */
  createdAt?: string;

  /** ISO timestamp for the latest product update. */
  updatedAt?: string;

  /** Barcode value associated with the product. */
  barcode?: string;

  /** URL to the QR code image for the product. */
  qrCode?: string;
}

/**
 * Props for the product review section component.
 */
export interface ReviewProps {
  /** Collection of product reviews to render. */
  reviews?: ProductReview[];
}

/**
 * Top-level response shape returned by the DummyJSON Products list endpoint.
 * The API wraps the array under a `products` key alongside pagination metadata
 * that is not consumed by the current implementation.
 */
export interface ProductsResponse {
  /** Array of product objects returned for the current page/query. */
  products: Product[];
  /** Total number of products available (not paginated). */
  total: number;
  /** Number of products skipped from the beginning. */
  skip: number;
  /** Number of products returned per page. */
  limit: number;
}
