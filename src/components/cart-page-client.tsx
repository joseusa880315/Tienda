"use client";

import Image from "next/image";
import Link from "next/link";
import { useCart } from "./cart-context";
import { useCurrency } from "./currency-context";
import { formatPrice } from "@/lib/format";

export function CartPageClient() {
  const { items, updateQuantity, removeItem, total, clearCart, ready } = useCart();
  const { currency, rates } = useCurrency();

  if (!ready) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="h-8 w-48 animate-pulse rounded bg-neutral-200" />
        <div className="mt-8 h-40 animate-pulse rounded-2xl bg-neutral-100" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <h1 className="text-3xl font-semibold tracking-tight text-neutral-900">Tu carrito</h1>
        <div className="mt-10 rounded-3xl border border-dashed border-neutral-300 bg-white px-6 py-16 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-neutral-100 text-neutral-500">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M6 8V6a6 6 0 1 1 12 0v2" />
              <path d="M3 8h18l-1 13H4L3 8Z" />
            </svg>
          </div>
          <p className="mt-5 text-xl font-semibold text-neutral-900">Tu carrito está vacío</p>
          <p className="mt-2 text-neutral-600">Explora el catálogo y agrega tus productos favoritos.</p>
          <Link
            href="/#catalogo"
            className="mt-8 inline-flex items-center justify-center rounded-full bg-neutral-900 px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-neutral-700"
          >
            Ir al catálogo
          </Link>
        </div>
      </div>
    );
  }

  const shipping = total >= 60 ? 0 : 5.99;
  const grandTotal = total + shipping;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-neutral-500">Compra</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-neutral-900">Tu carrito</h1>
        </div>
        <button
          type="button"
          onClick={clearCart}
          className="text-sm font-medium text-neutral-500 underline decoration-neutral-300 underline-offset-4 transition hover:text-neutral-900"
        >
          Vaciar carrito
        </button>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_360px] lg:items-start">
        <div className="space-y-4">
          {items.map((item) => (
            <div
              key={item.product.id}
              className="flex gap-4 rounded-2xl border border-neutral-200 bg-white p-4 sm:p-5"
            >
              <Link
                href={`/products/${item.product.id}`}
                className="relative h-28 w-28 flex-none overflow-hidden rounded-xl bg-neutral-100 sm:h-32 sm:w-32"
              >
                <Image
                  src={item.product.image}
                  alt={item.product.name}
                  fill
                  sizes="128px"
                  className="object-cover"
                />
              </Link>
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-neutral-500">
                      {item.product.category}
                    </p>
                    <Link
                      href={`/products/${item.product.id}`}
                      className="mt-1 block text-base font-semibold text-neutral-900 hover:text-neutral-700"
                    >
                      {item.product.name}
                    </Link>
                  </div>
                  <p className="text-base font-semibold text-neutral-900">
                    {formatPrice(item.product.price * item.quantity, currency, rates)}
                  </p>
                </div>

                <div className="mt-auto flex flex-wrap items-center justify-between gap-4 pt-4">
                  <div className="inline-flex items-center rounded-full border border-neutral-300 bg-white">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                      className="h-9 w-9 rounded-full text-neutral-700 transition hover:bg-neutral-100"
                      aria-label={`Disminuir cantidad de ${item.product.name}`}
                    >
                      −
                    </button>
                    <span className="w-8 text-center text-sm font-medium text-neutral-900">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                      className="h-9 w-9 rounded-full text-neutral-700 transition hover:bg-neutral-100"
                      aria-label={`Aumentar cantidad de ${item.product.name}`}
                    >
                      +
                    </button>
                  </div>

                  <div className="flex items-center gap-4">
                    <span className="text-sm text-neutral-500">
                      {formatPrice(item.product.price, currency, rates)} c/u
                    </span>
                    <button
                      type="button"
                      onClick={() => removeItem(item.product.id)}
                      className="text-sm font-medium text-red-600 transition hover:text-red-700"
                    >
                      Eliminar
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="rounded-3xl border border-neutral-200 bg-white p-6">
          <h2 className="text-lg font-semibold text-neutral-900">Resumen del pedido</h2>
          <div className="mt-6 space-y-3 text-sm">
            <div className="flex items-center justify-between text-neutral-600">
              <span>Subtotal</span>
              <span>{formatPrice(total, currency, rates)}</span>
            </div>
            <div className="flex items-center justify-between text-neutral-600">
              <span>Envío</span>
              <span>{shipping === 0 ? "Gratis" : formatPrice(shipping, currency, rates)}</span>
            </div>
            {shipping > 0 && (
              <p className="text-xs text-neutral-500">
                Envío gratis en pedidos desde {formatPrice(60, currency, rates)}.
              </p>
            )}
            <div className="border-t border-neutral-200 pt-3">
              <div className="flex items-center justify-between text-base font-semibold text-neutral-900">
                <span>Total</span>
                <span>{formatPrice(grandTotal, currency, rates)}</span>
              </div>
              <p className="mt-1 text-xs text-neutral-500">Impuestos incluidos si aplican.</p>
            </div>
          </div>

          <Link
            href="/checkout"
            className="mt-6 inline-flex w-full items-center justify-center rounded-full bg-neutral-900 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-neutral-700"
          >
            Continuar al pago
          </Link>
          <Link
            href="/#catalogo"
            className="mt-3 inline-flex w-full items-center justify-center rounded-full border border-neutral-300 px-6 py-3.5 text-sm font-semibold text-neutral-900 transition hover:border-neutral-900"
          >
            Seguir comprando
          </Link>
        </div>
      </div>
    </div>
  );
}
