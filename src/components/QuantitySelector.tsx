"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import { useDebounce } from "@/hooks/useDebounce";
import type { Product } from "@/interface/products";

interface QuantitySelectorProps {
  product: Product;
  stock: number;
}

/**
 * Quantity selector component with add to cart and buy now buttons.
 * Allows users to increase/decrease quantity and add product to cart or checkout directly.
 * Uses debounce hook to handle quantity changes efficiently.
 */
export function QuantitySelector({ product, stock }: QuantitySelectorProps) {
  const router = useRouter();
  const locale = useLocale();
  const [quantity, setQuantity] = useState(1);
  const debouncedQuantity = useDebounce(quantity, 200);
  const [isAdded, setIsAdded] = useState(false);
  const [isBuying, setIsBuying] = useState(false);

  const handleIncrement = () => {
    if (quantity < stock) {
      setQuantity(quantity + 1);
    }
  };

  const handleDecrement = () => {
    if (quantity > 1) {
      setQuantity(quantity - 1);
    }
  };

  const handleAddToCart = () => {
    // Get existing cart from localStorage
    const existingCart = localStorage.getItem("cart");
    const cart = existingCart ? JSON.parse(existingCart) : [];

    // Check if product already exists in cart
    const existingItem = cart.find(
      (item: { id: number; quantity: number }) => item.id === product.id,
    );

    if (existingItem) {
      // Update quantity if product exists
      existingItem.quantity += debouncedQuantity;
    } else {
      // Add new product to cart
      cart.push({
        id: product.id,
        title: product.title,
        price: product.price,
        thumbnail: product.thumbnail,
        stock: stock,
        quantity: debouncedQuantity,
      });
    }

    // Save updated cart to localStorage
    localStorage.setItem("cart", JSON.stringify(cart));

    // Dispatch custom event to notify header component
    window.dispatchEvent(new Event("cart-updated"));

    // Show success feedback
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 2000);
  };

  const handleBuyNow = () => {
    setIsBuying(true);

    // Get existing cart from localStorage
    const existingCart = localStorage.getItem("cart");
    const cart = existingCart ? JSON.parse(existingCart) : [];

    // Check if product already exists in cart
    const existingItem = cart.find(
      (item: { id: number; quantity: number }) => item.id === product.id,
    );

    if (existingItem) {
      // Update quantity if product exists
      existingItem.quantity += debouncedQuantity;
    } else {
      // Add new product to cart
      cart.push({
        id: product.id,
        title: product.title,
        price: product.price,
        thumbnail: product.thumbnail,
        stock: stock,
        quantity: debouncedQuantity,
      });
    }

    // Save updated cart to localStorage
    localStorage.setItem("cart", JSON.stringify(cart));

    // Dispatch custom event to notify header component
    window.dispatchEvent(new Event("cart-updated"));

    // Navigate to checkout page
    router.push(`/${locale}/checkout`);
  };

  const totalPrice = product.price * quantity;

  return (
    <div className="flex flex-col gap-4">
      {/* Stock Info */}
      <div className="text-sm">
        <span
          className={`font-semibold ${
            stock > 0 ? "text-green-600" : "text-red-600"
          }`}
        >
          {stock > 0 ? `In Stock (${stock} available)` : "Out of Stock"}
        </span>
      </div>

      {/* Quantity Selector */}
      <div className="flex items-center gap-4">
        <div className="flex items-center border border-slate-300 rounded-lg">
          <button
            onClick={handleDecrement}
            disabled={quantity <= 1}
            className="px-4 py-2 text-slate-600 hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            −
          </button>
          <div className="px-6 py-2 text-center font-semibold text-slate-900 min-w-20">
            {quantity}
          </div>
          <button
            onClick={handleIncrement}
            disabled={quantity >= stock}
            className="px-4 py-2 text-slate-600 hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            +
          </button>
        </div>

        {/* Add to Cart Button */}
        <button
          onClick={handleAddToCart}
          disabled={stock === 0}
          className={`flex-1 rounded-lg px-6 py-2 font-semibold text-white transition ${
            stock === 0
              ? "cursor-not-allowed bg-slate-400"
              : isAdded
                ? "bg-green-600"
                : "bg-blue-600 hover:bg-blue-700"
          }`}
        >
          {isAdded ? "✓ Added to Cart" : "Add to Cart"}
        </button>
      </div>

      {/* Buy Now Button */}
      <button
        onClick={handleBuyNow}
        disabled={stock === 0 || isBuying}
        className={`w-full rounded-lg px-6 py-3 font-semibold text-white transition ${
          stock === 0
            ? "cursor-not-allowed bg-slate-400"
            : isBuying
              ? "bg-amber-500 cursor-wait"
              : "bg-amber-500 hover:bg-amber-600"
        }`}
      >
        {isBuying ? "Processing..." : `Buy at $${totalPrice.toFixed(2)}`}
      </button>

      {/* Quantity Display */}
      <p className="text-sm text-slate-600">
        Quantity selected:{" "}
        <span className="font-semibold">{debouncedQuantity}</span>
      </p>
    </div>
  );
}
