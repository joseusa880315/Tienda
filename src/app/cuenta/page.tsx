import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getMyOrders } from "@/app/actions/orders";
import { logoutAction } from "@/app/actions/auth";
import { formatPrice } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { getPaymentMethodLabel } from "@/lib/payments";

export const metadata: Metadata = {
  title: "Mi cuenta | Tu Tienda",
};

async function getRates() {
  const row = await prisma.storeSetting.findUnique({ where: { key: "rate_EUR" } });
  const eur = row ? Number(row.value) : 0.92;
  return {
    USD: 1,
    EUR: Number.isFinite(eur) && eur > 0 ? eur : 0.92,
  };
}

async function AccountContent() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/cuenta");

  const [orders, rates] = await Promise.all([getMyOrders(), getRates()]);

  return (
    <>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-neutral-500">Mi cuenta</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-neutral-900">
            Hola, {user.name.split(" ")[0]}
          </h1>
          <p className="mt-2 text-neutral-600">{user.email}</p>
        </div>
        <form action={logoutAction}>
          <button
            type="submit"
            className="inline-flex items-center justify-center rounded-full border border-neutral-300 px-5 py-2.5 text-sm font-semibold text-neutral-900 transition hover:border-neutral-900"
          >
            Cerrar sesión
          </button>
        </form>
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-[320px_1fr]">
        <div className="rounded-3xl border border-neutral-200 bg-white p-6">
          <h2 className="text-lg font-semibold text-neutral-900">Tus datos</h2>
          <dl className="mt-5 space-y-4 text-sm">
            <div>
              <dt className="text-neutral-500">Nombre</dt>
              <dd className="mt-1 font-medium text-neutral-900">{user.name}</dd>
            </div>
            <div>
              <dt className="text-neutral-500">Correo</dt>
              <dd className="mt-1 font-medium text-neutral-900">{user.email}</dd>
            </div>
          </dl>
          <Link
            href="/#catalogo"
            className="mt-8 inline-flex w-full items-center justify-center rounded-full bg-neutral-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-neutral-700"
          >
            Ir a comprar
          </Link>
        </div>

        <div className="rounded-3xl border border-neutral-200 bg-white p-6">
          <h2 className="text-lg font-semibold text-neutral-900">Mis pedidos</h2>
          {orders.length === 0 ? (
            <div className="mt-6 rounded-2xl bg-neutral-50 px-5 py-10 text-center">
              <p className="font-medium text-neutral-900">Aún no tienes pedidos</p>
              <p className="mt-2 text-sm text-neutral-600">Cuando hagas una compra, aparecerá aquí.</p>
            </div>
          ) : (
            <div className="mt-6 space-y-4">
              {orders.map((order) => (
                <div key={order.id} className="rounded-2xl border border-neutral-200 p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-neutral-900">Pedido #{order.id.slice(-8).toUpperCase()}</p>
                      <p className="mt-1 text-sm text-neutral-500">
                        {new Date(order.createdAt).toLocaleDateString("es-ES", {
                          day: "2-digit",
                          month: "long",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-neutral-900">
                        {formatPrice(order.total, (order.currency === "EUR" ? "EUR" : "USD"), rates)}
                      </p>
                      <p className="mt-1 text-sm text-emerald-700 capitalize">{order.status === "confirmed" ? "Confirmado" : order.status === "pending_payment" ? "Pendiente de pago" : order.status === "payment_submitted" ? "Pago enviado" : order.status}</p>
                      <p className="mt-1 text-xs text-neutral-500">
                        {getPaymentMethodLabel((order.currency === "EUR" ? "EUR" : "USD"), order.paymentMethod)}
                      </p>
                    </div>
                  </div>
                  <ul className="mt-4 space-y-2 border-t border-neutral-100 pt-4 text-sm text-neutral-700">
                    {order.items.map((item) => (
                      <li key={item.id} className="flex items-center justify-between gap-4">
                        <span>{item.name} <span className="text-neutral-500">x{item.quantity}</span></span>
                        <span>{formatPrice(item.price * item.quantity, (order.currency === "EUR" ? "EUR" : "USD"), rates)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default function CuentaPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <Suspense fallback={<div className="h-64 animate-pulse rounded-3xl bg-neutral-100" />}>
        <AccountContent />
      </Suspense>
    </main>
  );
}
