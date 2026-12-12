import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminStoreForm } from "@/components/admin-store-form";
import { AdminRatesForm } from "@/components/admin-rates-form";
import { DEFAULT_RATES, formatPrice } from "@/lib/format";

function BarsChart({ data }: { data: { label: string; value: number }[] }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div className="mt-6">
      <div className="flex h-52 items-end gap-2">
        {data.map((d) => (
          <div key={d.label} className="flex flex-1 flex-col items-center gap-2">
            <div className="text-[11px] text-neutral-500">{d.value}</div>
            <div className="flex h-40 w-full items-end rounded-md bg-neutral-100">
              <div
                className="w-full rounded-md bg-emerald-600"
                style={{ height: `${Math.max(4, (d.value / max) * 100)}%` }}
                title={`${d.label}: ${d.value}`}
              />
            </div>
            <div className="text-[11px] text-neutral-600">{d.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

async function AdminDashboard() {
  const user = await getCurrentUser();
  if (!user) redirect("/admin/login");
  if (user.role !== "admin") redirect("/cuenta");

  const [productCount, orderCount, setting, rateEur, rateCup, orders, items] = await Promise.all([
    prisma.product.count(),
    prisma.order.count(),
    prisma.storeSetting.findUnique({ where: { key: "storeName" } }),
    prisma.storeSetting.findUnique({ where: { key: "rate_EUR" } }),
    prisma.storeSetting.findUnique({ where: { key: "rate_CUP" } }),
    prisma.order.findMany({ select: { total: true, currency: true, createdAt: true } }),
    prisma.orderItem.findMany({ select: { name: true, quantity: true, price: true, cost: true, order: { select: { currency: true } } } }),
  ]);

  const storeName = setting?.value ?? "Tu Tienda";
  const eur = rateEur ? Number(rateEur.value) : DEFAULT_RATES.EUR;
  const cup = rateCup ? Number(rateCup.value) : 320;

  const totalsByCurrency = orders.reduce<Record<string, number>>((acc, o) => {
    acc[o.currency] = (acc[o.currency] ?? 0) + o.total;
    return acc;
  }, {});

  const totalVolumeUsd = orders.reduce((sum, o) => sum + o.total, 0);
  const eurRate = Number.isFinite(eur) && eur > 0 ? eur : DEFAULT_RATES.EUR;
  const totalVolumeEur = totalVolumeUsd * eurRate;
  const totalCostUsd = items.reduce((sum, it) => sum + (Number(it.cost || 0) * it.quantity), 0);
  const totalProfitUsd = totalVolumeUsd - totalCostUsd;
  const totalProfitEur = totalProfitUsd * eurRate;

  // sales by day (last 7 days including today)
  const days: { label: string; key: string; value: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString("es-ES", { day: "2-digit", month: "2-digit" });
    days.push({ key, label, value: 0 });
  }
  for (const o of orders) {
    const key = new Date(o.createdAt).toISOString().slice(0, 10);
    const day = days.find((d) => d.key === key);
    if (day) day.value += 1;
  }

  const productSales = new Map<string, { name: string; qty: number; revenueUsd: number; revenueEur: number }>();
  for (const it of items) {
    const prev = productSales.get(it.name) ?? { name: it.name, qty: 0, revenueUsd: 0, revenueEur: 0 };
    prev.qty += it.quantity;
    if (it.order.currency === "EUR") prev.revenueEur += it.price * it.quantity;
    else prev.revenueUsd += it.price * it.quantity;
    productSales.set(it.name, prev);
  }
  const topProducts = Array.from(productSales.values()).sort((a, b) => b.qty - a.qty).slice(0, 5);
  const totalOrders = orders.length;

  return (
    <>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-neutral-500">Administración</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-neutral-900">Panel de control</h1>
          <p className="mt-2 text-neutral-600">Gestiona productos, precios, imágenes y la configuración de tu tienda.</p>
        </div>
        <div className="flex gap-3">
          <Link href="/admin/productos" className="inline-flex rounded-full bg-neutral-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-neutral-700">
            Gestionar productos
          </Link>
          <Link href="/" className="inline-flex rounded-full border border-neutral-300 px-5 py-2.5 text-sm font-semibold text-neutral-900 hover:border-neutral-900">
            Ver tienda
          </Link>
        </div>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <div className="rounded-2xl border border-neutral-200 bg-white p-5">
          <p className="text-sm text-neutral-500">Productos</p>
          <p className="mt-2 text-3xl font-semibold text-neutral-900">{productCount}</p>
        </div>
        <div className="rounded-2xl border border-neutral-200 bg-white p-5">
          <p className="text-sm text-neutral-500">Pedidos</p>
          <p className="mt-2 text-3xl font-semibold text-neutral-900">{orderCount}</p>
        </div>
        <div className="rounded-2xl border border-neutral-200 bg-white p-5">
          <p className="text-sm text-neutral-500">Ventas (volumen general)</p>
          <p className="mt-2 text-2xl font-semibold text-neutral-900">{formatPrice(totalVolumeUsd, "USD")}</p>
          <p className="mt-1 text-xs text-neutral-500">Equivalente: {formatPrice(totalVolumeEur, "EUR")}</p>
        </div>
        <div className="rounded-2xl border border-neutral-200 bg-white p-5">
          <p className="text-sm text-neutral-500">Costo de productos vendidos</p>
          <p className="mt-2 text-2xl font-semibold text-neutral-900">{formatPrice(totalCostUsd, "USD")}</p>
          <p className="mt-1 text-xs text-neutral-500">Base costo (USD)</p>
        </div>
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
          <p className="text-sm text-emerald-700">Ganancia (ventas - costo)</p>
          <p className="mt-2 text-2xl font-semibold text-emerald-800">{formatPrice(totalProfitUsd, "USD")}</p>
          <p className="mt-1 text-xs text-emerald-700">Equivalente: {formatPrice(totalProfitEur, "EUR")}</p>
        </div>
        <div className="rounded-2xl border border-neutral-200 bg-white p-5">
          <p className="text-sm text-neutral-500">Ventas por moneda</p>
          <p className="mt-2 text-sm font-semibold text-neutral-900">USD: {formatPrice(totalsByCurrency["USD"] ?? 0, "USD")}</p>
          <p className="mt-1 text-sm font-semibold text-neutral-900">EUR: {formatPrice(totalsByCurrency["EUR"] ?? 0, "EUR")}</p>
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border border-neutral-200 bg-white p-6">
          <h2 className="text-lg font-semibold text-neutral-900">Ventas (pedidos por día)</h2>
          <p className="mt-2 text-sm text-neutral-600">Últimos 7 días. Total de pedidos: {totalOrders}.</p>
          <BarsChart data={days.map((d) => ({ label: d.label, value: d.value }))} />
        </div>

        <div className="rounded-3xl border border-neutral-200 bg-white p-6">
          <h2 className="text-lg font-semibold text-neutral-900">Productos más vendidos</h2>
          <p className="mt-2 text-sm text-neutral-600">Por cantidad de unidades vendidas.</p>
          {topProducts.length === 0 ? (
            <p className="mt-6 text-sm text-neutral-500">Aún no hay ventas registradas.</p>
          ) : (
            <div className="mt-6 space-y-4">
              {topProducts.map((p, i) => {
                const maxQty = Math.max(1, topProducts[0].qty);
                return (
                  <div key={p.name}>
                    <div className="flex items-center justify-between gap-4 text-sm">
                      <p className="font-medium text-neutral-900"><span className="text-neutral-400 mr-2">#{i + 1}</span>{p.name}</p>
                      <p className="text-neutral-600">{p.qty} uds.</p>
                    </div>
                    <div className="mt-2 h-2 rounded-full bg-neutral-100">
                      <div className="h-2 rounded-full bg-neutral-900" style={{ width: `${(p.qty / maxQty) * 100}%` }} />
                    </div>
                    <p className="mt-1 text-xs text-neutral-500">
                      {p.revenueUsd > 0 ? `USD: ${formatPrice(p.revenueUsd, "USD")}` : ""}
                      {p.revenueUsd > 0 && p.revenueEur > 0 ? " · " : ""}
                      {p.revenueEur > 0 ? `EUR: ${formatPrice(p.revenueEur, "EUR")}` : ""}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <AdminStoreForm storeName={storeName} />
        <AdminRatesForm rateEUR={Number.isFinite(eur) && eur > 0 ? eur : DEFAULT_RATES.EUR} rateCUP={Number.isFinite(cup) && cup > 0 ? cup : 320} />

        <div className="rounded-3xl border border-neutral-200 bg-white p-6">
          <h2 className="text-lg font-semibold text-neutral-900">Acciones rápidas</h2>
          <div className="mt-5 space-y-3">
            <Link href="/admin/productos/nuevo" className="flex items-center justify-between rounded-2xl border border-neutral-200 px-4 py-4 text-sm font-medium text-neutral-900 hover:border-neutral-900">
              <span>Agregar un producto nuevo</span>
              <span aria-hidden="true">→</span>
            </Link>
            <Link href="/admin/productos" className="flex items-center justify-between rounded-2xl border border-neutral-200 px-4 py-4 text-sm font-medium text-neutral-900 hover:border-neutral-900">
              <span>Editar precios, imágenes y detalles</span>
              <span aria-hidden="true">→</span>
            </Link>
            <Link href="/cuenta" className="flex items-center justify-between rounded-2xl border border-neutral-200 px-4 py-4 text-sm font-medium text-neutral-900 hover:border-neutral-900">
              <span>Ver mi cuenta</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
          <p className="mt-6 text-xs leading-5 text-neutral-500">
            Nota: para que tu cuenta sea admin automáticamente, configura <code className="rounded bg-neutral-100 px-1">ADMIN_EMAIL</code> en el archivo <code className="rounded bg-neutral-100 px-1">.env</code>.
          </p>
        </div>
      </div>
    </>
  );
}

export default function AdminPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <Suspense fallback={<div className="h-64 animate-pulse rounded-3xl bg-neutral-100" />}>
        <AdminDashboard />
      </Suspense>
    </main>
  );
}
