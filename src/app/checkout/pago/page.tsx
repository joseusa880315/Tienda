import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { getOrderById, confirmOrderPaymentAction } from "@/app/actions/orders";
import { formatPrice } from "@/lib/format";
import { getPaymentMethodLabel } from "@/lib/payments";
import { getPaymentInstructions } from "@/lib/payment-instructions";

type Props = { searchParams: Promise<{ order?: string }> };

async function PaymentContent({ searchParams }: Props) {
  const { order: orderId } = await searchParams;
  if (!orderId) notFound();
  const order = await getOrderById(orderId);
  if (!order) notFound();

  const currency = order.currency === "EUR" ? "EUR" : "USD";
  const methodLabel = getPaymentMethodLabel(currency, order.paymentMethod);
  const instructions = getPaymentInstructions(order.paymentMethod);
  const orderIdValue = order.id;

  async function confirmPayment() {
    "use server";
    const fd = new FormData();
    fd.set("orderId", orderIdValue);
    await confirmOrderPaymentAction(fd);
    redirect(`/checkout/success?order=${encodeURIComponent(orderIdValue)}&status=submitted`);
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <div className="rounded-3xl border border-neutral-200 bg-white p-6 sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-700">Pago pendiente</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-neutral-900">{instructions.title}</h1>
        <p className="mt-3 text-neutral-600">
          Pedido <span className="font-medium text-neutral-900">#{order.id.slice(-8).toUpperCase()}</span> · Total:{" "}
          <span className="font-medium text-neutral-900">{formatPrice(order.total, currency)}</span>
        </p>

        <div className="mt-8 rounded-2xl bg-neutral-50 p-5">
          <p className="text-sm font-medium text-neutral-900">Método seleccionado</p>
          <p className="mt-1 text-neutral-700">{methodLabel}</p>
        </div>

        <div className="mt-8">
          <h2 className="text-lg font-semibold text-neutral-900">Sigue estos pasos para completar el pago</h2>
          <ol className="mt-5 space-y-4">
            {instructions.steps.map((step, i) => (
              <li key={i} className="flex gap-4">
                <span className="flex h-7 w-7 flex-none items-center justify-center rounded-full bg-neutral-900 text-xs font-semibold text-white">
                  {i + 1}
                </span>
                <p className="pt-0.5 text-sm leading-6 text-neutral-700">{step}</p>
              </li>
            ))}
          </ol>
          {instructions.note && (
            <p className="mt-6 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">{instructions.note}</p>
          )}
        </div>

        <form action={confirmPayment} className="mt-8 flex flex-wrap gap-3">
          <button
            type="submit"
            className="inline-flex items-center justify-center rounded-full bg-neutral-900 px-7 py-3.5 text-sm font-semibold text-white hover:bg-neutral-700"
          >
            Ya realicé el pago
          </button>
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-full border border-neutral-300 px-7 py-3.5 text-sm font-semibold text-neutral-900 hover:border-neutral-900"
          >
            Volver a la tienda
          </Link>
        </form>
        <p className="mt-4 text-xs text-neutral-500">Al confirmar, tu pedido quedará marcado como pago enviado/pendiente de verificación.</p>
      </div>

      <div className="rounded-3xl border border-neutral-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-neutral-900">Resumen del pedido</h2>
        <ul className="mt-5 space-y-3 text-sm">
          {order.items.map((item) => (
            <li key={item.id} className="flex justify-between gap-4">
              <span className="text-neutral-700">{item.name} <span className="text-neutral-500">x{item.quantity}</span></span>
              <span className="font-medium text-neutral-900">{formatPrice(item.price * item.quantity, currency)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-5 border-t border-neutral-200 pt-4 flex items-center justify-between text-base font-semibold text-neutral-900">
          <span>Total</span>
          <span>{formatPrice(order.total, currency)}</span>
        </div>
        <div className="mt-4 text-sm text-neutral-600">
          <p>Estado: <span className="font-medium text-amber-700">{order.status === "payment_submitted" ? "Pago enviado" : "Pendiente de pago"}</span></p>
        </div>
      </div>
    </div>
  );
}

export default function PagoPage({ searchParams }: Props) {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <Suspense fallback={<div className="h-64 animate-pulse rounded-3xl bg-neutral-100" />}>
        <PaymentContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
