import { Suspense } from "react";
import { OrderSuccess } from "@/components/order-success";

export const metadata = {
  title: "Pedido confirmado | Tu Tienda",
};

export default function CheckoutSuccessPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-24">
      <Suspense
        fallback={
          <div className="rounded-3xl border border-neutral-200 bg-white px-6 py-14 text-center text-neutral-500">
            Cargando...
          </div>
        }
      >
        <OrderSuccess />
      </Suspense>
    </main>
  );
}
