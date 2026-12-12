"use client";

import Link from "next/link";
import { useCart } from "./cart-context";
import { useCurrency } from "./currency-context";
import type { Currency } from "@/lib/format";

type HeaderUser = { name: string; email: string; role: "user" | "admin" } | null;

export function Header({ user, storeName }: { user: HeaderUser; storeName: string }) {
  const { count, ready } = useCart();
  const { currency, setCurrency } = useCurrency();

  return (
    <header className="sticky top-0 z-40 border-b border-neutral-200/80 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-700 text-sm font-bold text-white">
            T
          </span>
          <span className="text-lg font-semibold tracking-tight text-neutral-900">
            {storeName}
          </span>
        </Link>

        <nav className="flex items-center gap-2 text-sm font-medium text-neutral-600 sm:gap-4">
          <Link href="/#catalogo" className="hidden transition hover:text-neutral-900 sm:inline">
            Catálogo
          </Link>


          {user ? (
            <Link
              href="/cuenta"
              className="hidden rounded-full px-3 py-2 text-neutral-700 transition hover:bg-neutral-100 hover:text-neutral-900 sm:inline-flex"
              title={user.email}
            >
              Mi cuenta
            </Link>
          ) : (
            <Link
              href="/login"
              className="hidden rounded-full px-3 py-2 text-neutral-700 transition hover:bg-neutral-100 hover:text-neutral-900 sm:inline-flex"
            >
              Iniciar sesión
            </Link>
          )}

          <label className="flex items-center gap-2 text-xs text-neutral-500">
            <span className="hidden md:inline">Moneda</span>
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value as Currency)}
              className="rounded-full border border-neutral-200 bg-white px-2.5 py-1.5 text-sm font-medium text-neutral-900 outline-none focus:border-neutral-900"
              aria-label="Seleccionar moneda"
            >
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
            </select>
          </label>

          <Link
            href="/cart"
            className="relative flex items-center gap-2 rounded-full border border-neutral-200 px-4 py-2 text-neutral-900 transition hover:border-neutral-900"
            aria-label="Ver carrito"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M6 8V6a6 6 0 1 1 12 0v2" />
              <path d="M3 8h18l-1 13H4L3 8Z" />
            </svg>
            <span className="hidden sm:inline">Carrito</span>
            {ready && count > 0 && (
              <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-emerald-700 px-1 text-[11px] font-semibold text-white">
                {count}
              </span>
            )}
          </Link>

          {/* Mobile account link */}
          <Link
            href={user ? "/cuenta" : "/login"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-neutral-200 text-neutral-700 transition hover:border-neutral-900 sm:hidden"
            aria-label={user ? "Mi cuenta" : "Iniciar sesión"}
            title={user ? "Mi cuenta" : "Iniciar sesión"}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M20 21a8 8 0 0 0-16 0" />
              <circle cx="12" cy="7" r="4" />
            </svg>
          </Link>
        </nav>
      </div>
    </header>
  );
}
