"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import type { Product } from "@/interface/products";

interface ProductCardProps {
  product: Product;
  locale: string;
}

/**
 * Product card component with add to cart functionality.
 */
export function ProductCard({ product, locale }: ProductCardProps) {
  const [isAdded, setIsAdded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsLoading(true);

    try {
      // Fetch full product details to get stock
      const response = await fetch(
        `https://dummyjson.com/products/${product.id}`,
      );
      const fullProduct = await response.json();

      // Get existing cart from localStorage
      const existingCart = localStorage.getItem("cart");
      const cart = existingCart ? JSON.parse(existingCart) : [];

      // Check if product already exists in cart
      const existingItem = cart.find(
        (item: { id: number; quantity: number }) => item.id === product.id,
      );

      if (existingItem) {
        // Update quantity if product exists (add 1), but don't exceed stock
        const newQuantity = Math.min(
          existingItem.quantity + 1,
          fullProduct.stock,
        );
        existingItem.quantity = newQuantity;
      } else {
        // Add new product to cart with quantity 1
        cart.push({
          id: product.id,
          title: product.title,
          price: product.price,
          thumbnail: product.thumbnail,
          stock: fullProduct.stock,
          quantity: 1,
        });
      }

      // Save updated cart to localStorage
      localStorage.setItem("cart", JSON.stringify(cart));

      // Dispatch custom event to notify header component
      window.dispatchEvent(new Event("cart-updated"));

      // Show success feedback
      setIsAdded(true);
      setTimeout(() => setIsAdded(false), 2000);
    } catch (error) {
      console.error("Error adding to cart:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <article className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md flex flex-col h-full">
      <Link href={`/${locale}/products/${product.id}`} className="block flex-1">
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
            <h2 className="line-clamp-1 text-lg font-semibold text-slate-900">
              {product.title}
            </h2>
            <span className="rounded bg-emerald-100 px-2 py-1 text-sm font-semibold text-emerald-700">
              ${product.price}
            </span>
          </div>

          <p className="line-clamp-2 text-sm text-slate-600">
            {product.description}
          </p>

          <div className="flex items-center justify-between text-sm text-slate-500">
            <span>Category: {product.category}</span>
            <span>Rating: {product.rating}</span>
          </div>

          {product.brand ? (
            <p className="text-sm text-slate-500">Brand: {product.brand}</p>
          ) : null}
        </div>
      </Link>

      {/* Add to Cart Button */}
      <div className="border-t border-slate-200 p-4">
        <button
          onClick={handleAddToCart}
          disabled={isLoading}
          className={`w-full rounded-lg px-4 py-2 font-semibold text-white transition ${
            isAdded
              ? "bg-green-600"
              : isLoading
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-700"
          }`}
        >
          {isLoading
            ? "Adding..."
            : isAdded
              ? "✓ Added to Cart"
              : "Add to Cart"}
        </button>
      </div>
    </article>
  );
}
