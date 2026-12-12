import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { deleteProductAction } from "@/app/actions/admin";
import { formatPrice } from "@/lib/format";

async function AdminProducts() {
  const user = await getCurrentUser();
  if (!user) redirect("/admin/login");
  if (user.role !== "admin") redirect("/cuenta");

  const products = await prisma.product.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-neutral-500">Admin</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-neutral-900">Productos</h1>
          <p className="mt-2 text-neutral-600">Edita precios, imágenes, categorías y disponibilidad.</p>
        </div>
        <div className="flex gap-3">
          <Link href="/admin/productos/nuevo" className="inline-flex rounded-full bg-neutral-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-neutral-700">
            Nuevo producto
          </Link>
          <Link href="/admin" className="inline-flex rounded-full border border-neutral-300 px-5 py-2.5 text-sm font-semibold text-neutral-900 hover:border-neutral-900">
            Volver al panel
          </Link>
        </div>
      </div>

      <div className="mt-8 overflow-hidden rounded-3xl border border-neutral-200 bg-white">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-neutral-50 text-neutral-600">
              <tr>
                <th className="px-5 py-4 font-medium">Producto</th>
                <th className="px-5 py-4 font-medium">Categoría</th>
                <th className="px-5 py-4 font-medium">Precio</th>
                <th className="px-5 py-4 font-medium">Estado</th>
                <th className="px-5 py-4 font-medium">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {products.map((p) => (
                <tr key={p.id}>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={p.image} alt={p.name} className="h-12 w-12 rounded-lg bg-neutral-100 object-cover" />
                      <div>
                        <p className="font-medium text-neutral-900">{p.name}</p>
                        <p className="text-xs text-neutral-500">{p.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-neutral-700">{p.category}</td>
                  <td className="px-5 py-4 text-neutral-900">{formatPrice(p.price, "USD")}</td>
                  <td className="px-5 py-4">
                    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${p.active ? "bg-emerald-50 text-emerald-700" : "bg-neutral-100 text-neutral-600"}`}>
                      {p.active ? "Activo" : "Oculto"}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <Link href={`/admin/productos/${p.id}`} className="font-medium text-neutral-900 underline decoration-neutral-300 underline-offset-4">
                        Editar
                      </Link>
                      <form action={deleteProductAction}>
                        <input type="hidden" name="id" value={p.id} />
                        <button type="submit" className="font-medium text-red-600 underline decoration-red-200 underline-offset-4">
                          Eliminar
                        </button>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
              {products.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-neutral-500">No hay productos todavía.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

export default function AdminProductsPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <Suspense fallback={<div className="h-64 animate-pulse rounded-3xl bg-neutral-100" />}>
        <AdminProducts />
      </Suspense>
    </main>
  );
}
