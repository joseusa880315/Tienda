import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getProductById, getRelatedProducts } from "@/lib/products";
import { ProductPurchase } from "@/components/product-purchase";
import { Price } from "@/components/price";
import { ReviewSection } from "@/components/review-section";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { ProductCard } from "@/components/product-card";

type Props = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const product = await getProductById(id);
  if (!product) return { title: "Producto no encontrado" };
  return {
    title: `${product.name} | Tu Tienda`,
    description: product.description,
  };
}

function Stars({ value }: { value: number }) {
  const full = Math.round(value);
  return (
    <div className="flex items-center gap-0.5 text-amber-500" aria-label={`${value} de 5`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <svg key={i} width="16" height="16" viewBox="0 0 24 24" fill={i < full ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.5">
          <path d="m12 3 2.9 5.9 6.5.9-4.7 4.6 1.1 6.5-5.8-3.1-5.8 3.1 1.1-6.5L2.6 9.8l6.5-.9L12 3Z" />
        </svg>
      ))}
    </div>
  );
}

async function ProductContent({ params }: Props) {
  const { id } = await params;
  const [product, reviews, user] = await Promise.all([
    getProductById(id),
    prisma.review.findMany({ where: { productId: id }, orderBy: { createdAt: "desc" } }),
    getCurrentUser(),
  ]);
  if (!product) notFound();

  const related = await getRelatedProducts(product.category, product.id);
  const hasDeal = typeof product.compareAtPrice === "number" && product.compareAtPrice > product.price;
  const discount = hasDeal ? Math.round(((product.compareAtPrice! - product.price) / product.compareAtPrice!) * 100) : 0;

  return (
    <>
      <div className="mt-8 grid gap-10 lg:grid-cols-2 lg:items-start">
        <div className="relative aspect-square overflow-hidden rounded-3xl bg-neutral-100">
          <Image
            src={product.image}
            alt={product.name}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
          <div className="absolute left-4 top-4 flex flex-col gap-2">
            {hasDeal && <span className="rounded-full bg-red-600 px-4 py-1.5 text-xs font-semibold text-white shadow-sm">-{discount}%</span>}
            {product.badge && <span className="rounded-full bg-white/95 px-4 py-1.5 text-xs font-semibold text-neutral-900 shadow-sm">{product.badge}</span>}
          </div>
        </div>

        <div className="py-2">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-700">
            {product.category}
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-neutral-900 sm:text-4xl">
            {product.name}
          </h1>

          <div className="mt-3 flex items-center gap-3">
            {product.ratingCount ? (
              <>
                <Stars value={product.ratingAverage ?? 0} />
                <span className="text-sm text-neutral-600">{product.ratingAverage} ({product.ratingCount} opiniones)</span>
              </>
            ) : (
              <span className="text-sm text-neutral-500">Sin valoraciones todavía</span>
            )}
          </div>

          <div className="mt-4 flex items-baseline gap-3">
            <Price amount={product.price} className="text-2xl font-semibold text-neutral-900" />
            {hasDeal && <Price amount={product.compareAtPrice!} className="text-lg text-neutral-400 line-through" />}
          </div>

          <p className={`mt-2 text-sm font-medium ${product.stock > 0 ? "text-emerald-700" : "text-red-600"}`}>
            {product.stock > 0 ? (product.stock <= 10 ? `Solo quedan ${product.stock} unidades` : "En stock") : "Agotado"}
          </p>

          <p className="mt-6 text-base leading-8 text-neutral-600">
            {product.description}
          </p>

          <ul className="mt-8 grid gap-3 sm:grid-cols-2">
            {product.features.map((feature) => (
              <li
                key={feature}
                className="flex items-start gap-3 rounded-xl bg-neutral-50 px-4 py-3 text-sm text-neutral-700"
              >
                <span className="mt-0.5 flex h-5 w-5 flex-none items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                </span>
                <span>{feature}</span>
              </li>
            ))}
          </ul>

          <ProductPurchase product={product} />

          <div className="mt-8 border-t border-neutral-200 pt-6 text-sm text-neutral-600 space-y-2">
            <p>Entrega estimada: 2-5 días hábiles (demo).</p>
            <p>Precios mostrados en USD o EUR según tu selección.</p>
          </div>
        </div>
      </div>

      <ReviewSection
        productId={product.id}
        reviews={reviews.map((r) => ({ id: r.id, userName: r.userName, rating: r.rating, comment: r.comment, createdAt: r.createdAt }))}
        canReview={!!user}
      />

      {related.length > 0 && (
        <section className="mt-14 border-t border-neutral-200 pt-10">
          <h2 className="text-2xl font-semibold tracking-tight text-neutral-900">Productos relacionados</h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}
    </>
  );
}

export default function ProductPage({ params }: Props) {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <Link
        href="/#catalogo"
        className="inline-flex items-center gap-2 text-sm font-medium text-neutral-600 transition hover:text-neutral-900"
      >
        <span aria-hidden="true">←</span> Volver al catálogo
      </Link>
      <Suspense fallback={<div className="mt-10 h-96 animate-pulse rounded-3xl bg-neutral-100" />}>
        <ProductContent params={params} />
      </Suspense>
    </main>
  );
}
