"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import LanguageSwitcher from "./LanguageSwitcher";
import Image from "next/image";
interface HeaderProps {
  locale: string;
}

/**
 * Header component with navigation.
 * Displays links to products and cart with cart item count, language switcher, and logout button.
 */
export function Header({ locale }: HeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [cartCount, setCartCount] = useState(0);

  // Update cart count from localStorage
  useEffect(() => {
    const updateCartCount = () => {
      const cart = localStorage.getItem("cart");
      if (cart) {
        const items = JSON.parse(cart);
        const count = items.reduce(
          (sum: number, item: { quantity: number }) => sum + item.quantity,
          0,
        );
        setCartCount(count);
      } else {
        setCartCount(0);
      }
    };

    updateCartCount();

    // Listen for storage changes
    window.addEventListener("storage", updateCartCount);
    // Custom event to update cart from same tab
    window.addEventListener("cart-updated", updateCartCount);

    return () => {
      window.removeEventListener("storage", updateCartCount);
      window.removeEventListener("cart-updated", updateCartCount);
    };
  }, []);

  const handleLogout = () => {
    // Clear auth tokens and user data
    localStorage.removeItem("auth_access_token");
    localStorage.removeItem("auth_refresh_token");
    localStorage.removeItem("auth_user_email");
    localStorage.removeItem("auth_user_name");
    localStorage.removeItem("auth_user_address");

    // Clear cart and orders
    localStorage.removeItem("cart");
    localStorage.removeItem("orders");
    localStorage.removeItem("user");

    // Dispatch event to update cart
    window.dispatchEvent(new Event("cart-updated"));

    // Show logout confirmation
    alert("You have been logged out successfully.");

    // Redirect to login
    router.push(`/${locale}/auth/login`);
  };

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link
            href={`/${locale}`}
            className="flex items-center gap-2 text-2xl font-bold text-slate-900 hover:text-blue-600 transition"
          >
            <Image
              src="/assets/site_logo.jpg"
              alt="E-Commerce Logo"
              width={180}
              height={120}
              className="object-contain"
            />
          </Link>

          {/* Navigation */}
          <nav className="flex items-center gap-6">
            <Link
              href={`/${locale}/products`}
              className={`transition ${
                pathname.includes("/products")
                  ? "font-semibold text-blue-600"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Products
            </Link>

            <Link
              href={`/${locale}/cart`}
              className={`relative transition ${
                pathname.includes("/cart")
                  ? "font-semibold text-blue-600"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Cart
              {cartCount > 0 && (
                <span className="absolute -right-4 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-red-600 text-xs font-bold text-white">
                  {cartCount}
                </span>
              )}
            </Link>

            {/* Divider */}
            <div className="w-px h-6 bg-slate-200"></div>

            {/* Language Switcher */}
            <LanguageSwitcher />

            {/* Logout Button */}
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              Logout
            </button>
          </nav>
        </div>
      </div>
    </header>
  );
}
