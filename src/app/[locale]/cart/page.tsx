"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

interface CartItem {
  id: number;
  title: string;
  price: number;
  thumbnail: string;
  quantity: number;
  stock?: number;
}

/**
 * Cart page component.
 * Displays items from localStorage cart and allows quantity adjustment.
 */
export default function CartPage({
  params,
}: Readonly<{
  params: Promise<{ locale: string }>;
}>) {
  const [locale, setLocale] = useState<string>("");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Initialize cart from localStorage
  useEffect(() => {
    const initCart = async () => {
      const params_data = await params;
      setLocale(params_data.locale);

      const savedCart = localStorage.getItem("cart");
      if (savedCart) {
        setCart(JSON.parse(savedCart));
      }
      setIsLoading(false);
    };

    initCart();
  }, [params]);

  const updateQuantity = (id: number, newQuantity: number) => {
    if (newQuantity < 1) return;

    const updatedCart = cart
      .map((item) => {
        if (item.id === id) {
          // Check if new quantity exceeds stock
          const maxQuantity = item.stock ?? newQuantity;
          return {
            ...item,
            quantity: Math.min(newQuantity, maxQuantity),
          };
        }
        return item;
      })
      .filter((item) => item.quantity > 0);

    setCart(updatedCart);
    localStorage.setItem("cart", JSON.stringify(updatedCart));
    // Dispatch custom event to notify header
    window.dispatchEvent(new Event("cart-updated"));
  };

  const removeItem = (id: number) => {
    const updatedCart = cart.filter((item) => item.id !== id);
    setCart(updatedCart);
    localStorage.setItem("cart", JSON.stringify(updatedCart));
    // Dispatch custom event to notify header
    window.dispatchEvent(new Event("cart-updated"));
  };

  const clearCart = () => {
    setCart([]);
    localStorage.removeItem("cart");
    // Dispatch custom event to notify header
    window.dispatchEvent(new Event("cart-updated"));
  };

  const subtotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const tax = subtotal * 0.1; // 10% tax
  const total = subtotal + tax;

  if (isLoading) {
    return (
      <main className="mx-auto w-full px-6 py-10 bg-white">
        <div className="text-center">Loading...</div>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full px-6 py-10 bg-white">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Shopping Cart</h1>
        <Link
          href={`/${locale}/products`}
          className="mt-2 inline-block text-blue-600 hover:underline"
        >
          ← Continue Shopping
        </Link>
      </header>

      {cart.length === 0 ? (
        <div className="rounded-lg border border-slate-200 bg-slate-50 py-12 text-center">
          <p className="mb-4 text-slate-600">Your cart is empty</p>
          <Link
            href={`/${locale}/products`}
            className="inline-block rounded-lg bg-blue-600 px-6 py-2 text-white hover:bg-blue-700"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-3">
          {/* Cart Items */}
          <div className="lg:col-span-2">
            <div className="rounded-lg border border-slate-200 bg-white">
              {cart.map((item) => (
                <div
                  key={item.id}
                  className="flex gap-4 border-b border-slate-200 p-4 last:border-b-0"
                >
                  {/* Product Image */}
                  <div className="relative h-24 w-24 flex-shrink-0">
                    <Image
                      src={item.thumbnail}
                      alt={item.title}
                      fill
                      className="object-cover rounded"
                    />
                  </div>

                  {/* Product Details */}
                  <div className="flex flex-1 flex-col justify-between">
                    <div>
                      <h3 className="font-semibold text-slate-900">
                        {item.title}
                      </h3>
                      <p className="text-sm text-slate-600">
                        ${item.price.toFixed(2)} each
                      </p>
                    </div>

                    <div className="flex items-center justify-between">
                      {/* Quantity Controls */}
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() =>
                              updateQuantity(item.id, item.quantity - 1)
                            }
                            disabled={item.quantity <= 1}
                            className="rounded border border-slate-300 px-2 py-1 text-slate-600 hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            −
                          </button>
                          <span className="w-8 text-center font-semibold">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() =>
                              updateQuantity(item.id, item.quantity + 1)
                            }
                            disabled={
                              item.quantity >= (item.stock ?? item.quantity)
                            }
                            className="rounded border border-slate-300 px-2 py-1 text-slate-600 hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            +
                          </button>
                        </div>
                        {item.stock && (
                          <span className="text-xs text-slate-500">
                            Max: {item.stock}
                          </span>
                        )}
                      </div>

                      {/* Price and Remove */}
                      <div className="flex items-center gap-4">
                        <p className="font-semibold text-slate-900">
                          ${(item.price * item.quantity).toFixed(2)}
                        </p>
                        <button
                          onClick={() => removeItem(item.id)}
                          className="text-sm text-red-600 hover:text-red-700"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Clear Cart Button */}
            <button
              onClick={clearCart}
              className="mt-4 text-sm text-slate-600 hover:text-slate-900"
            >
              Clear Cart
            </button>
          </div>

          {/* Order Summary */}
          <div className="rounded-lg border border-slate-200 bg-white p-6 h-fit sticky top-20">
            <h2 className="mb-4 text-lg font-semibold text-slate-900">
              Order Summary
            </h2>

            <div className="space-y-3 border-b border-slate-200 pb-4">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal ({cart.length} items)</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Tax (10%)</span>
                <span>${tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Shipping</span>
                <span className="text-green-600">Free</span>
              </div>
            </div>

            <div className="mt-4 flex justify-between text-lg font-bold text-slate-900">
              <span>Total</span>
              <span>${total.toFixed(2)}</span>
            </div>

            <Link
              href={`/${locale}/checkout`}
              className="mt-6 w-full rounded-lg bg-blue-600 py-3 font-semibold text-white transition hover:bg-blue-700 flex items-center justify-center text-center"
            >
              Proceed to Checkout
            </Link>

            <Link
              href={`/${locale}/products`}
              className="mt-2 w-full rounded-lg border border-slate-300 py-2 font-semibold text-slate-700 transition hover:bg-slate-100 flex items-center justify-center text-center"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      )}
    </main>
  );
}
