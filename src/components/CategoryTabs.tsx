"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useLocale } from "next-intl";

interface Product {
  id: number;
  title: string;
  price: number;
  thumbnail: string;
  rating: number;
  category: string;
}

interface CategoryProduct {
  products: Product[];
  total: number;
  skip: number;
  limit: number;
}

const CATEGORY_ICONS: { [key: string]: string } = {
  beauty: "💄",
  fragrances: "🌸",
  furniture: "🛋️",
  groceries: "🛒",
  "home-decoration": "🏠",
  "kitchen-accessories": "🍳",
  laptops: "💻",
  "mens-shirts": "👔",
  "mens-shoes": "👞",
  "mens-watches": "⌚",
  "mobile-accessories": "📱",
  motorcycle: "🏍️",
  "skin-care": "✨",
  smartphones: "📲",
  "sports-accessories": "⚽",
  sunglasses: "😎",
  tablets: "📱",
  tops: "👕",
  vehicle: "🚗",
  "womens-bags": "👜",
  "womens-dresses": "👗",
  "womens-jewellery": "💎",
  "womens-shoes": "👠",
  "womens-watches": "⌚",
};

/**
 * Category Tabs Component
 * Displays product categories as scrollable tabs with products grid
 */
export function CategoryTabs() {
  const locale = useLocale();
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoadingCategories, setIsLoadingCategories] = useState(true);
  const [isLoadingProducts, setIsLoadingProducts] = useState(false);
  const [addedProduct, setAddedProduct] = useState<number | null>(null);

  // Fetch categories on mount
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch(
          "https://dummyjson.com/products/category-list",
        );
        const data: string[] = await response.json();
        setCategories(data);
        // Set first category as selected by default
        if (data.length > 0) {
          setSelectedCategory(data[0]);
        }
      } catch (error) {
        console.error("Error fetching categories:", error);
      } finally {
        setIsLoadingCategories(false);
      }
    };

    fetchCategories();
  }, []);

  // Fetch products when category changes
  useEffect(() => {
    if (!selectedCategory) return;

    const fetchProducts = async () => {
      setIsLoadingProducts(true);
      try {
        const response = await fetch(
          `https://dummyjson.com/products/category/${selectedCategory}`,
        );
        const data: CategoryProduct = await response.json();
        setProducts(data.products);
      } catch (error) {
        console.error("Error fetching products:", error);
      } finally {
        setIsLoadingProducts(false);
      }
    };

    fetchProducts();
  }, [selectedCategory]);

  // Handle add to cart
  const handleAddToCart = async (
    e: React.MouseEvent<HTMLButtonElement>,
    product: Product,
  ) => {
    e.preventDefault();
    e.stopPropagation();

    try {
      // Fetch full product details to get stock
      const response = await fetch(
        `https://dummyjson.com/products/${product.id}`,
      );
      const fullProduct = await response.json();

      const cart = localStorage.getItem("cart");
      const cartItems = cart ? JSON.parse(cart) : [];

      // Check if product already in cart
      const existingItem = cartItems.find(
        (item: any) => item.id === product.id,
      );

      if (existingItem) {
        // Update quantity but don't exceed stock
        const newQuantity = Math.min(
          existingItem.quantity + 1,
          fullProduct.stock,
        );
        existingItem.quantity = newQuantity;
      } else {
        cartItems.push({
          id: product.id,
          title: product.title,
          price: product.price,
          thumbnail: product.thumbnail,
          stock: fullProduct.stock,
          quantity: 1,
        });
      }

      localStorage.setItem("cart", JSON.stringify(cartItems));
      window.dispatchEvent(new Event("cart-updated"));

      // Show success feedback
      setAddedProduct(product.id);
      setTimeout(() => setAddedProduct(null), 2000);
    } catch (error) {
      console.error("Error adding to cart:", error);
    }
  };

  if (isLoadingCategories) {
    return (
      <div className="w-full bg-white">
        <div className="p-4 text-center text-slate-600">
          Loading categories...
        </div>
      </div>
    );
  }

  return (
    <div className="w-full bg-white">
      {/* Category Tabs */}
      <div className="border-b border-slate-200">
        <div className="mx-auto max-w-6xl px-6">
          <div className="flex gap-2 overflow-x-auto py-4 scrollbar-hide">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`flex items-center gap-2 whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium transition ${
                  selectedCategory === category
                    ? "border-b-2 border-blue-600 bg-blue-50 text-blue-600"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                }`}
              >
                <span className="text-lg">
                  {CATEGORY_ICONS[category] || "📦"}
                </span>
                <span className="capitalize">{category.replace("-", " ")}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Products Grid */}
      <div className="mx-auto max-w-6xl px-6 py-8">
        <h2 className="mb-6 text-2xl font-bold text-slate-900 capitalize">
          {selectedCategory?.replace("-", " ")}
        </h2>

        {isLoadingProducts ? (
          <div className="text-center text-slate-600">Loading products...</div>
        ) : products.length === 0 ? (
          <div className="text-center text-slate-600">
            No products found in this category
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product) => (
              <Link
                key={product.id}
                href={`/${locale}/products/${product.id}`}
                className="group"
              >
                <div className="overflow-hidden rounded-lg border border-slate-200 bg-white transition hover:shadow-lg">
                  {/* Product Image */}
                  <div className="relative h-48 w-full overflow-hidden bg-slate-100">
                    <Image
                      src={product.thumbnail}
                      alt={product.title}
                      fill
                      className="object-cover transition group-hover:scale-105"
                    />
                  </div>

                  {/* Product Info */}
                  <div className="p-4">
                    <h3 className="line-clamp-2 text-sm font-semibold text-slate-900">
                      {product.title}
                    </h3>

                    {/* Rating */}
                    <div className="mt-2 flex items-center gap-1">
                      <span className="text-xs text-yellow-500">★</span>
                      <span className="text-xs font-medium text-slate-600">
                        {product.rating.toFixed(1)}
                      </span>
                    </div>

                    {/* Price */}
                    <div className="mt-3 flex items-center justify-between gap-2">
                      <span className="text-lg font-bold text-slate-900">
                        ${product.price.toFixed(2)}
                      </span>
                      <button
                        onClick={(e) => handleAddToCart(e, product)}
                        className="flex-1 rounded bg-blue-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 active:scale-95"
                      >
                        {addedProduct === product.id ? "✓ Added" : "Add"}
                      </button>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
