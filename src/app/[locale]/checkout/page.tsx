"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

interface CartItem {
  id: number;
  title: string;
  price: number;
  thumbnail: string;
  quantity: number;
}

interface ShippingInfo {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

interface PaymentInfo {
  cardNumber: string;
  cardHolder: string;
  expiryDate: string;
  cvv: string;
}

/**
 * Checkout page component.
 * Handles order placement with shipping and payment information.
 */
export default function CheckoutPage({
  params,
}: Readonly<{
  params: Promise<{ locale: string }>;
}>) {
  const router = useRouter();
  const [locale, setLocale] = useState<string>("");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);

  // Form states
  const [shipping, setShipping] = useState<ShippingInfo>({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    zipCode: "",
    country: "",
  });

  const [payment, setPayment] = useState<PaymentInfo>({
    cardNumber: "",
    cardHolder: "",
    expiryDate: "",
    cvv: "",
  });

  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  // Initialize cart from localStorage
  useEffect(() => {
    const initCheckout = async () => {
      const params_data = await params;
      setLocale(params_data.locale);

      const savedCart = localStorage.getItem("cart");
      if (savedCart) {
        const parsedCart = JSON.parse(savedCart);
        if (parsedCart.length === 0) {
          // Redirect to cart if empty
          router.push(`/${params_data.locale}/cart`);
        }
        setCart(parsedCart);
      } else {
        // Redirect to cart if no items
        router.push(`/${params_data.locale}/cart`);
      }
      setIsLoading(false);
    };

    initCheckout();
  }, [params, router]);

  const subtotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const tax = subtotal * 0.1;
  const shippingCost = 0; // Free shipping
  const total = subtotal + tax + shippingCost;

  const validateForm = (): boolean => {
    const newErrors: { [key: string]: string } = {};

    // Shipping validation
    if (!shipping.firstName.trim())
      newErrors.firstName = "First name is required";
    if (!shipping.lastName.trim()) newErrors.lastName = "Last name is required";
    if (!shipping.email.trim()) newErrors.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(shipping.email))
      newErrors.email = "Invalid email format";
    if (!shipping.phone.trim()) newErrors.phone = "Phone is required";
    if (!shipping.address.trim()) newErrors.address = "Address is required";
    if (!shipping.city.trim()) newErrors.city = "City is required";
    if (!shipping.state.trim()) newErrors.state = "State is required";
    if (!shipping.zipCode.trim()) newErrors.zipCode = "ZIP code is required";
    if (!shipping.country.trim()) newErrors.country = "Country is required";

    // Payment validation
    if (!payment.cardNumber.trim())
      newErrors.cardNumber = "Card number is required";
    else if (!/^\d{16}$/.test(payment.cardNumber.replace(/\s/g, "")))
      newErrors.cardNumber = "Card number must be 16 digits";

    if (!payment.cardHolder.trim())
      newErrors.cardHolder = "Card holder name is required";
    if (!payment.expiryDate.trim())
      newErrors.expiryDate = "Expiry date is required";
    else if (!/^\d{2}\/\d{2}$/.test(payment.expiryDate))
      newErrors.expiryDate = "Expiry date must be MM/YY";

    if (!payment.cvv.trim()) newErrors.cvv = "CVV is required";
    else if (!/^\d{3,4}$/.test(payment.cvv))
      newErrors.cvv = "CVV must be 3-4 digits";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    // Simulate API call
    setTimeout(() => {
      // Create order object
      const order = {
        orderId: `ORD-${Date.now()}`,
        date: new Date().toLocaleDateString(),
        items: cart,
        shipping,
        subtotal,
        tax,
        shippingCost,
        total,
      };

      // Save order to localStorage
      const existingOrders = localStorage.getItem("orders");
      const orders = existingOrders ? JSON.parse(existingOrders) : [];
      orders.push(order);
      localStorage.setItem("orders", JSON.stringify(orders));

      // Clear cart
      localStorage.removeItem("cart");
      window.dispatchEvent(new Event("cart-updated"));

      setOrderPlaced(true);
      setIsSubmitting(false);

      // Redirect to order confirmation after 2 seconds
      setTimeout(() => {
        router.push(`/${locale}/order-confirmation/${order.orderId}`);
      }, 2000);
    }, 1500);
  };

  const handleShippingChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setShipping((prev) => ({
      ...prev,
      [name]: value,
    }));
    // Clear error for this field
    if (errors[name]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const handlePaymentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let { name, value } = e.target;

    // Format card number
    if (name === "cardNumber") {
      value = value
        .replace(/\s/g, "")
        .replace(/(\d{4})/g, "$1 ")
        .trim();
    }

    // Format expiry date
    if (name === "expiryDate") {
      value = value.replace(/\D/g, "");
      if (value.length >= 2) {
        value = value.slice(0, 2) + "/" + value.slice(2, 4);
      }
    }

    // Only allow digits for CVV
    if (name === "cvv") {
      value = value.replace(/\D/g, "").slice(0, 4);
    }

    setPayment((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Clear error for this field
    if (errors[name]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  if (isLoading) {
    return (
      <main className="mx-auto w-full px-6 py-10 bg-white">
        <div className="text-center">Loading checkout...</div>
      </main>
    );
  }

  if (orderPlaced) {
    return (
      <main className="mx-auto w-full px-6 py-10 bg-white">
        <div className="rounded-lg border-2 border-green-500 bg-green-50 p-8 text-center">
          <div className="mb-4 text-5xl">✓</div>
          <h1 className="text-3xl font-bold text-green-600">
            Order Placed Successfully!
          </h1>
          <p className="mt-4 text-slate-600">
            Redirecting to order confirmation...
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full px-6 py-10 bg-white">
      <h1 className="text-3xl font-bold text-slate-900 mb-8">Checkout</h1>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Main Checkout Form */}
        <div className="lg:col-span-2">
          <form onSubmit={handlePlaceOrder} className="space-y-8">
            {/* Shipping Information */}
            <section className="rounded-lg border border-slate-200 bg-white p-6">
              <h2 className="text-2xl font-semibold text-slate-900 mb-6">
                Shipping Information
              </h2>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    First Name *
                  </label>
                  <input
                    type="text"
                    name="firstName"
                    value={shipping.firstName}
                    onChange={handleShippingChange}
                    className={`w-full rounded-lg border px-4 py-2 focus:outline-none focus:ring-2 ${
                      errors.firstName
                        ? "border-red-500 focus:ring-red-500"
                        : "border-slate-300 focus:ring-blue-500"
                    }`}
                    placeholder="John"
                  />
                  {errors.firstName && (
                    <p className="mt-1 text-sm text-red-600">
                      {errors.firstName}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Last Name *
                  </label>
                  <input
                    type="text"
                    name="lastName"
                    value={shipping.lastName}
                    onChange={handleShippingChange}
                    className={`w-full rounded-lg border px-4 py-2 focus:outline-none focus:ring-2 ${
                      errors.lastName
                        ? "border-red-500 focus:ring-red-500"
                        : "border-slate-300 focus:ring-blue-500"
                    }`}
                    placeholder="Doe"
                  />
                  {errors.lastName && (
                    <p className="mt-1 text-sm text-red-600">
                      {errors.lastName}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Email *
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={shipping.email}
                    onChange={handleShippingChange}
                    className={`w-full rounded-lg border px-4 py-2 focus:outline-none focus:ring-2 ${
                      errors.email
                        ? "border-red-500 focus:ring-red-500"
                        : "border-slate-300 focus:ring-blue-500"
                    }`}
                    placeholder="john@example.com"
                  />
                  {errors.email && (
                    <p className="mt-1 text-sm text-red-600">{errors.email}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Phone *
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={shipping.phone}
                    onChange={handleShippingChange}
                    className={`w-full rounded-lg border px-4 py-2 focus:outline-none focus:ring-2 ${
                      errors.phone
                        ? "border-red-500 focus:ring-red-500"
                        : "border-slate-300 focus:ring-blue-500"
                    }`}
                    placeholder="+1 (555) 123-4567"
                  />
                  {errors.phone && (
                    <p className="mt-1 text-sm text-red-600">{errors.phone}</p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Address *
                  </label>
                  <input
                    type="text"
                    name="address"
                    value={shipping.address}
                    onChange={handleShippingChange}
                    className={`w-full rounded-lg border px-4 py-2 focus:outline-none focus:ring-2 ${
                      errors.address
                        ? "border-red-500 focus:ring-red-500"
                        : "border-slate-300 focus:ring-blue-500"
                    }`}
                    placeholder="123 Main Street"
                  />
                  {errors.address && (
                    <p className="mt-1 text-sm text-red-600">
                      {errors.address}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    City *
                  </label>
                  <input
                    type="text"
                    name="city"
                    value={shipping.city}
                    onChange={handleShippingChange}
                    className={`w-full rounded-lg border px-4 py-2 focus:outline-none focus:ring-2 ${
                      errors.city
                        ? "border-red-500 focus:ring-red-500"
                        : "border-slate-300 focus:ring-blue-500"
                    }`}
                    placeholder="New York"
                  />
                  {errors.city && (
                    <p className="mt-1 text-sm text-red-600">{errors.city}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    State/Province *
                  </label>
                  <input
                    type="text"
                    name="state"
                    value={shipping.state}
                    onChange={handleShippingChange}
                    className={`w-full rounded-lg border px-4 py-2 focus:outline-none focus:ring-2 ${
                      errors.state
                        ? "border-red-500 focus:ring-red-500"
                        : "border-slate-300 focus:ring-blue-500"
                    }`}
                    placeholder="NY"
                  />
                  {errors.state && (
                    <p className="mt-1 text-sm text-red-600">{errors.state}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    ZIP Code *
                  </label>
                  <input
                    type="text"
                    name="zipCode"
                    value={shipping.zipCode}
                    onChange={handleShippingChange}
                    className={`w-full rounded-lg border px-4 py-2 focus:outline-none focus:ring-2 ${
                      errors.zipCode
                        ? "border-red-500 focus:ring-red-500"
                        : "border-slate-300 focus:ring-blue-500"
                    }`}
                    placeholder="10001"
                  />
                  {errors.zipCode && (
                    <p className="mt-1 text-sm text-red-600">
                      {errors.zipCode}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Country *
                  </label>
                  <input
                    type="text"
                    name="country"
                    value={shipping.country}
                    onChange={handleShippingChange}
                    className={`w-full rounded-lg border px-4 py-2 focus:outline-none focus:ring-2 ${
                      errors.country
                        ? "border-red-500 focus:ring-red-500"
                        : "border-slate-300 focus:ring-blue-500"
                    }`}
                    placeholder="United States"
                  />
                  {errors.country && (
                    <p className="mt-1 text-sm text-red-600">
                      {errors.country}
                    </p>
                  )}
                </div>
              </div>
            </section>

            {/* Payment Information */}
            <section className="rounded-lg border border-slate-200 bg-white p-6">
              <h2 className="text-2xl font-semibold text-slate-900 mb-6">
                Payment Information
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Card Number *
                  </label>
                  <input
                    type="text"
                    name="cardNumber"
                    value={payment.cardNumber}
                    onChange={handlePaymentChange}
                    placeholder="1234 5678 9012 3456"
                    maxLength="19"
                    className={`w-full rounded-lg border px-4 py-2 focus:outline-none focus:ring-2 ${
                      errors.cardNumber
                        ? "border-red-500 focus:ring-red-500"
                        : "border-slate-300 focus:ring-blue-500"
                    }`}
                  />
                  {errors.cardNumber && (
                    <p className="mt-1 text-sm text-red-600">
                      {errors.cardNumber}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Card Holder Name *
                  </label>
                  <input
                    type="text"
                    name="cardHolder"
                    value={payment.cardHolder}
                    onChange={handlePaymentChange}
                    placeholder="John Doe"
                    className={`w-full rounded-lg border px-4 py-2 focus:outline-none focus:ring-2 ${
                      errors.cardHolder
                        ? "border-red-500 focus:ring-red-500"
                        : "border-slate-300 focus:ring-blue-500"
                    }`}
                  />
                  {errors.cardHolder && (
                    <p className="mt-1 text-sm text-red-600">
                      {errors.cardHolder}
                    </p>
                  )}
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Expiry Date (MM/YY) *
                    </label>
                    <input
                      type="text"
                      name="expiryDate"
                      value={payment.expiryDate}
                      onChange={handlePaymentChange}
                      placeholder="12/25"
                      maxLength="5"
                      className={`w-full rounded-lg border px-4 py-2 focus:outline-none focus:ring-2 ${
                        errors.expiryDate
                          ? "border-red-500 focus:ring-red-500"
                          : "border-slate-300 focus:ring-blue-500"
                      }`}
                    />
                    {errors.expiryDate && (
                      <p className="mt-1 text-sm text-red-600">
                        {errors.expiryDate}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      CVV *
                    </label>
                    <input
                      type="text"
                      name="cvv"
                      value={payment.cvv}
                      onChange={handlePaymentChange}
                      placeholder="123"
                      maxLength="4"
                      className={`w-full rounded-lg border px-4 py-2 focus:outline-none focus:ring-2 ${
                        errors.cvv
                          ? "border-red-500 focus:ring-red-500"
                          : "border-slate-300 focus:ring-blue-500"
                      }`}
                    />
                    {errors.cvv && (
                      <p className="mt-1 text-sm text-red-600">{errors.cvv}</p>
                    )}
                  </div>
                </div>
              </div>
            </section>

            {/* Navigation and Submit */}
            <div className="flex gap-4">
              <Link
                href={`/${locale}/cart`}
                className="flex-1 rounded-lg border border-slate-300 px-6 py-3 text-center font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Back to Cart
              </Link>
              <button
                type="submit"
                disabled={isSubmitting}
                className={`flex-1 rounded-lg px-6 py-3 font-semibold text-white transition ${
                  isSubmitting
                    ? "bg-slate-400 cursor-not-allowed"
                    : "bg-green-600 hover:bg-green-700"
                }`}
              >
                {isSubmitting ? "Processing..." : "Place Order"}
              </button>
            </div>
          </form>
        </div>

        {/* Order Summary */}
        <aside className="lg:col-span-1">
          <div className="sticky top-20 rounded-lg border border-slate-200 bg-white p-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">
              Order Summary
            </h3>

            {/* Cart Items */}
            <div className="space-y-3 mb-4 max-h-64 overflow-y-auto">
              {cart.map((item) => (
                <div key={item.id} className="flex gap-3 pb-3 border-b">
                  <div className="relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg bg-slate-100">
                    <Image
                      src={item.thumbnail}
                      alt={item.title}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-1 text-sm">
                    <p className="font-medium text-slate-900 truncate">
                      {item.title}
                    </p>
                    <p className="text-slate-600">Qty: {item.quantity}</p>
                    <p className="font-semibold text-slate-900">
                      ${(item.price * item.quantity).toFixed(2)}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Pricing Summary */}
            <div className="space-y-3 border-t pt-4">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Tax (10%)</span>
                <span>${tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Shipping</span>
                <span className="font-semibold text-green-600">Free</span>
              </div>
              <div className="border-t pt-3 flex justify-between">
                <span className="font-semibold text-slate-900">Total</span>
                <span className="text-2xl font-bold text-green-600">
                  ${total.toFixed(2)}
                </span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
