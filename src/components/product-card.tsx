"use client";

import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/lib/types";
import { formatPrice } from "@/lib/format";
import { AddToCartButton } from "./add-to-cart-button";
import { useCurrency } from "./currency-context";

function Stars({ value }: { value: number }) {
  const full = Math.round(value);
  return (
    <div className="flex items-center gap-0.5 text-amber-500" aria-label={`${value} de 5`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <svg key={i} width="14" height="14" viewBox="0 0 24 24" fill={i < full ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.5">
          <path d="m12 3 2.9 5.9 6.5.9-4.7 4.6 1.1 6.5-5.8-3.1-5.8 3.1 1.1-6.5L2.6 9.8l6.5-.9L12 3Z" />
        </svg>
      ))}
    </div>
  );
}

export function ProductCard({ product }: { product: Product }) {
  const { currency, rates } = useCurrency();
  const hasDeal = typeof product.compareAtPrice === "number" && product.compareAtPrice > product.price;
  const discount = hasDeal
    ? Math.round(((product.compareAtPrice! - product.price) / product.compareAtPrice!) * 100)
    : 0;

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white transition hover:-translate-y-0.5 hover:shadow-lg">
      <Link
        href={`/products/${product.id}`}
        className="relative block aspect-square overflow-hidden bg-neutral-100"
      >
        <Image
          src={product.image}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover transition duration-500 group-hover:scale-105"
        />
        {(product.badge || hasDeal) && (
          <div className="absolute left-3 top-3 flex flex-col gap-2">
            {hasDeal && (
              <span className="rounded-full bg-red-600 px-3 py-1 text-xs font-semibold text-white shadow-sm">
                -{discount}%
              </span>
            )}
            {product.badge && (
              <span className="rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-neutral-900 shadow-sm">
                {product.badge}
              </span>
            )}
          </div>
        )}
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-medium uppercase tracking-wider text-neutral-500">
          {product.category}
        </p>
        <Link href={`/products/${product.id}`} className="mt-2 block">
          <h3 className="text-base font-semibold text-neutral-900 group-hover:text-neutral-700">
            {product.name}
          </h3>
        </Link>

        <div className="mt-2 flex items-center gap-2">
          {product.ratingCount ? (
            <>
              <Stars value={product.ratingAverage ?? 0} />
              <span className="text-xs text-neutral-500">({product.ratingCount})</span>
            </>
          ) : (
            <span className="text-xs text-neutral-400">Sin valoraciones</span>
          )}
        </div>

        <p className="mt-2 line-clamp-2 text-sm leading-6 text-neutral-600">
          {product.description}
        </p>

        <div className="mt-auto pt-5">
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-semibold text-neutral-900">
              {formatPrice(product.price, currency, rates)}
            </span>
            {hasDeal && (
              <span className="text-sm text-neutral-400 line-through">
                {formatPrice(product.compareAtPrice!, currency, rates)}
              </span>
            )}
          </div>
          <p className={`mt-1 text-xs ${product.stock > 0 ? "text-emerald-700" : "text-red-600"}`}>
            {product.stock > 0 ? (product.stock <= 10 ? `Solo quedan ${product.stock}` : "En stock") : "Agotado"}
          </p>
          <div className="mt-4">
            <AddToCartButton product={product} className="w-full px-4 py-2.5 text-xs" />
          </div>
        </div>
      </div>
    </div>
  );
}
