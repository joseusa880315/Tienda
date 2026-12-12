import Link from "next/link";
import { Suspense } from "react";
import { getProducts } from "@/lib/products";
import { Catalog } from "@/components/catalog";
import { ProductCard } from "@/components/product-card";

async function DealsSection() {
  const products = await getProducts();
  const deals = products.filter((p) => p.compareAtPrice && p.compareAtPrice > p.price).slice(0, 4);
  const picks = (deals.length ? deals : products.slice(0, 4));
  return (
    <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-red-600">Ofertas</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-neutral-900 sm:text-3xl">Aprovecha precios especiales</h2>
        </div>
        <Link href="#catalogo" className="text-sm font-medium text-neutral-900 underline decoration-neutral-300 underline-offset-4">Ver todo</Link>
      </div>
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {picks.map((p) => <ProductCard key={p.id} product={p} />)}
      </div>
    </section>
  );
}

async function CatalogSection() {
  const products = await getProducts();
  return <Catalog products={products} />;
}

async function CategoryBar() {
  const products = await getProducts();
  const cats = Array.from(new Set(products.map((p) => p.category)));
  return (
    <div className="border-b border-neutral-200 bg-neutral-900 text-white">
      <div className="mx-auto flex max-w-6xl gap-5 overflow-x-auto px-4 py-3 text-sm sm:px-6">
        <Link href="#catalogo" className="whitespace-nowrap font-medium hover:text-emerald-300">Todo</Link>
        {cats.map((c) => (
          <Link key={c} href="#catalogo" className="whitespace-nowrap text-neutral-200 hover:text-white">{c}</Link>
        ))}
        <Link href="/cart" className="ml-auto whitespace-nowrap text-neutral-200 hover:text-white">Carrito</Link>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <main>
      <Suspense fallback={<div className="bg-neutral-900 py-3" />}>
        <CategoryBar />
      </Suspense>

      <section className="border-b border-neutral-200 bg-[linear-gradient(180deg,#eef8f3_0%,#ffffff_100%)]">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:items-center lg:py-18">
          <div>
            <p className="inline-flex rounded-full bg-white px-4 py-1.5 text-sm font-medium text-emerald-800 shadow-sm">
              Tu tienda online, fácil y rápida
            </p>
            <h1 className="mt-6 text-4xl font-semibold tracking-tight text-neutral-900 sm:text-5xl">
              Compra lo que necesitas en un solo lugar
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-neutral-600">
              Cárnicos y embutidos, aseo personal y equipos para la cocina y el hogar. Precios claros, carrito y checkout.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="#catalogo"
                className="inline-flex items-center justify-center rounded-full bg-emerald-700 px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-emerald-800"
              >
                Ver productos
              </Link>
              <Link
                href="/cart"
                className="inline-flex items-center justify-center rounded-full border border-neutral-300 bg-white px-7 py-3.5 text-sm font-semibold text-neutral-900 transition hover:border-neutral-900"
              >
                Ir al carrito
              </Link>
            </div>
            <div className="mt-8 grid grid-cols-2 gap-3 text-sm text-neutral-700 sm:grid-cols-3">
              <div className="rounded-2xl bg-white/80 p-4 shadow-sm"><p className="font-medium text-neutral-900">Envío rápido</p><p className="mt-1 text-neutral-600">Seguimiento simple</p></div>
              <div className="rounded-2xl bg-white/80 p-4 shadow-sm"><p className="font-medium text-neutral-900">Compra segura</p><p className="mt-1 text-neutral-600">Pedido confirmado</p></div>
              <div className="rounded-2xl bg-white/80 p-4 shadow-sm"><p className="font-medium text-neutral-900">USD / EUR</p><p className="mt-1 text-neutral-600">Elige tu moneda</p></div>
            </div>
          </div>

          <div className="rounded-3xl bg-neutral-900 p-8 text-white shadow-xl">
            <p className="text-sm font-medium text-emerald-300">Destacado</p>
            <h2 className="mt-3 text-3xl font-semibold">Ofertas y novedades para tu día a día</h2>
            <p className="mt-4 text-neutral-300">Descubre productos seleccionados con buenos precios y calidad.</p>
            <div className="mt-8 grid grid-cols-2 gap-4">
              <div className="rounded-2xl bg-white/10 p-4">
                <p className="text-sm text-neutral-300">Cárnicos</p>
                <p className="mt-1 font-semibold">Sabor y calidad</p>
              </div>
              <div className="rounded-2xl bg-white/10 p-4">
                <p className="text-sm text-neutral-300">Hogar</p>
                <p className="mt-1 font-semibold">Soluciones prácticas</p>
              </div>
              <div className="rounded-2xl bg-white/10 p-4">
                <p className="text-sm text-neutral-300">Aseo</p>
                <p className="mt-1 font-semibold">Cuidado diario</p>
              </div>
              <div className="rounded-2xl bg-white/10 p-4">
                <p className="text-sm text-neutral-300">Cocina</p>
                <p className="mt-1 font-semibold">Equipa tu espacio</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Suspense fallback={<div className="mx-auto max-w-6xl px-4 py-16 text-neutral-500 sm:px-6">Cargando ofertas...</div>}>
        <DealsSection />
      </Suspense>

      <Suspense fallback={<div className="mx-auto max-w-6xl px-4 py-16 text-neutral-500 sm:px-6">Cargando productos...</div>}>
        <CatalogSection />
      </Suspense>
    </main>
  );
}
