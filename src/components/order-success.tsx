"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

export function OrderSuccess() {
  const searchParams = useSearchParams();
  const order = searchParams.get("order");
  const status = searchParams.get("status");
  const submitted = status === "submitted";

  return (
    <div className="rounded-3xl border border-neutral-200 bg-white px-6 py-14 text-center sm:px-10">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M20 6 9 17l-5-5" />
        </svg>
      </div>
      <p className="mt-6 text-sm font-semibold uppercase tracking-[0.2em] text-emerald-700">
        {submitted ? "Pago enviado" : "Pedido recibido"}
      </p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-neutral-900">
        {submitted ? "¡Hemos recibido tu confirmación de pago!" : "¡Gracias por tu pedido!"}
      </h1>
      <p className="mx-auto mt-4 max-w-md text-neutral-600">
        {submitted
          ? "Tu pedido quedó marcado como pago enviado/pendiente de verificación. Te contactaremos si hace falta confirmar algún detalle."
          : "Tu pedido fue registrado. Sigue las instrucciones de pago para completarlo."}
      </p>
      {order && (
        <p className="mt-6 inline-flex rounded-full bg-neutral-100 px-4 py-2 text-sm font-medium text-neutral-800">
          Número de pedido: {order.slice(-8).toUpperCase()}
        </p>
      )}
      <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
        <Link
          href="/"
          className="inline-flex items-center justify-center rounded-full bg-neutral-900 px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-neutral-700"
        >
          Volver al inicio
        </Link>
        <Link
          href="/cuenta"
          className="inline-flex items-center justify-center rounded-full border border-neutral-300 px-7 py-3.5 text-sm font-semibold text-neutral-900 transition hover:border-neutral-900"
        >
          Ver mis pedidos
        </Link>
      </div>
    </div>
  );
}
