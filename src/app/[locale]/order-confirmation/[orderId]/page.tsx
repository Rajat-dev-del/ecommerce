"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

interface OrderItem {
  id: number;
  title: string;
  price: number;
  thumbnail: string;
  quantity: number;
}

interface Order {
  orderId: string;
  date: string;
  items: OrderItem[];
  shipping: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
  subtotal: number;
  tax: number;
  shippingCost: number;
  total: number;
}

/**
 * Order confirmation page component.
 * Displays order details after successful checkout.
 */
export default function OrderConfirmationPage({
  params,
}: Readonly<{
  params: Promise<{ locale: string; orderId: string }>;
}>) {
  const [locale, setLocale] = useState<string>("");
  const [orderId, setOrderId] = useState<string>("");
  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    const loadOrder = async () => {
      const params_data = await params;
      setLocale(params_data.locale);
      setOrderId(params_data.orderId);

      // Get orders from localStorage
      const ordersJson = localStorage.getItem("orders");
      if (ordersJson) {
        const orders: Order[] = JSON.parse(ordersJson);
        const foundOrder = orders.find(
          (o) => o.orderId === params_data.orderId,
        );

        if (foundOrder) {
          setOrder(foundOrder);
        } else {
          setNotFound(true);
        }
      } else {
        setNotFound(true);
      }

      setIsLoading(false);
    };

    loadOrder();
  }, [params]);

  if (isLoading) {
    return (
      <main className="mx-auto w-full px-6 py-10 bg-white">
        <div className="text-center">Loading order confirmation...</div>
      </main>
    );
  }

  if (notFound || !order) {
    return (
      <main className="mx-auto w-full px-6 py-10 bg-white">
        <div className="rounded-lg border border-red-200 bg-red-50 p-8 text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-4">
            Order Not Found
          </h1>
          <p className="text-slate-600 mb-6">
            We couldn't find the order you're looking for.
          </p>
          <Link
            href={`/${locale}/products`}
            className="inline-block rounded-lg bg-blue-600 px-6 py-2 text-white hover:bg-blue-700"
          >
            Continue Shopping
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full px-6 py-10 bg-white">
      {/* Success Message */}
      <div className="mb-8 rounded-lg border-2 border-green-500 bg-green-50 p-6 text-center">
        <div className="mb-3 text-4xl">✓</div>
        <h1 className="text-3xl font-bold text-green-600">
          Thank You for Your Order!
        </h1>
        <p className="mt-2 text-slate-600">
          Your order has been successfully placed and confirmed.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Order Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Order Info */}
          <section className="rounded-lg border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">
              Order Information
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-sm text-slate-600">Order ID</p>
                <p className="font-mono text-lg font-semibold text-slate-900">
                  {order.orderId}
                </p>
              </div>
              <div>
                <p className="text-sm text-slate-600">Order Date</p>
                <p className="font-semibold text-slate-900">{order.date}</p>
              </div>
            </div>
          </section>

          {/* Shipping Information */}
          <section className="rounded-lg border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">
              Shipping Address
            </h2>
            <p className="text-slate-900">
              {order.shipping.firstName} {order.shipping.lastName}
            </p>
            <p className="text-slate-600">{order.shipping.address}</p>
            <p className="text-slate-600">
              {order.shipping.city}, {order.shipping.state}{" "}
              {order.shipping.zipCode}
            </p>
            <p className="text-slate-600">{order.shipping.country}</p>
            <p className="mt-4 text-sm text-slate-600">
              <strong>Email:</strong> {order.shipping.email}
            </p>
            <p className="text-sm text-slate-600">
              <strong>Phone:</strong> {order.shipping.phone}
            </p>
          </section>

          {/* Order Items */}
          <section className="rounded-lg border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">
              Order Items
            </h2>
            <div className="space-y-4">
              {order.items.map((item) => (
                <div
                  key={item.id}
                  className="flex gap-4 border-b border-slate-200 pb-4 last:border-b-0"
                >
                  {/* Product Image */}
                  <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-lg bg-slate-100">
                    <Image
                      src={item.thumbnail}
                      alt={item.title}
                      fill
                      className="object-cover"
                    />
                  </div>

                  {/* Product Details */}
                  <div className="flex-1">
                    <h3 className="font-semibold text-slate-900">
                      {item.title}
                    </h3>
                    <p className="text-sm text-slate-600">
                      Quantity: {item.quantity}
                    </p>
                    <p className="text-sm text-slate-600">
                      Price: ${item.price.toFixed(2)} each
                    </p>
                  </div>

                  {/* Item Total */}
                  <div className="text-right">
                    <p className="font-semibold text-slate-900">
                      ${(item.price * item.quantity).toFixed(2)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Order Summary Sidebar */}
        <div className="lg:col-span-1">
          <div className="sticky top-20 rounded-lg border border-slate-200 bg-white p-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">
              Order Summary
            </h3>

            <div className="space-y-3 border-b border-slate-200 pb-4">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span>${order.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Tax (10%)</span>
                <span>${order.tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Shipping</span>
                <span className="font-semibold text-green-600">Free</span>
              </div>
            </div>

            <div className="mt-4 flex justify-between text-xl font-bold">
              <span>Total</span>
              <span className="text-green-600">${order.total.toFixed(2)}</span>
            </div>

            {/* Status Badge */}
            <div className="mt-6 rounded-lg bg-green-50 p-4 text-center">
              <p className="text-sm text-green-700 font-semibold">
                ✓ Payment Confirmed
              </p>
            </div>

            {/* Actions */}
            <div className="mt-6 space-y-3">
              <button
                onClick={() => window.print()}
                className="w-full rounded-lg border border-slate-300 px-4 py-2 font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Print Order
              </button>
              <Link
                href={`/${locale}/products`}
                className="block rounded-lg bg-blue-600 px-4 py-2 text-center font-semibold text-white transition hover:bg-blue-700"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Next Steps */}
      <section className="mt-8 rounded-lg border border-blue-200 bg-blue-50 p-6">
        <h3 className="text-lg font-semibold text-blue-900 mb-4">Next Steps</h3>
        <ul className="space-y-2 text-slate-700">
          <li>
            ✓ A confirmation email has been sent to{" "}
            <span className="font-semibold">{order.shipping.email}</span>
          </li>
          <li>
            ✓ Your order will be processed and shipped within 2-3 business days
          </li>
          <li>
            ✓ You'll receive a tracking number via email once your package ships
          </li>
          <li>✓ Estimated delivery: 5-7 business days after shipment</li>
        </ul>
      </section>
    </main>
  );
}
