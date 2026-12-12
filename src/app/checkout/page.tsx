import type { Metadata } from "next";
import { Suspense } from "react";
import { CheckoutSection } from "@/components/checkout-section";

export const metadata: Metadata = {
  title: "Checkout | Tu Tienda",
};

export default function CheckoutPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-neutral-500">Finalizar compra</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-neutral-900">Checkout</h1>
      <div className="mt-10">
        <Suspense fallback={<div className="h-40 animate-pulse rounded-2xl bg-neutral-100" />}>
          <CheckoutSection />
        </Suspense>
      </div>
    </main>
  );
}
