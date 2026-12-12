import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getCurrentUser } from "@/lib/auth";
import { AdminProductForm } from "@/components/admin-product-form";

async function NewProduct() {
  const user = await getCurrentUser();
  if (!user) redirect("/admin/login");
  if (user.role !== "admin") redirect("/cuenta");
  return (
    <>
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-neutral-500">Admin</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-neutral-900">Nuevo producto</h1>
      <p className="mt-2 text-neutral-600">Agrega un producto a la tienda.</p>
      <div className="mt-8">
        <AdminProductForm mode="create" />
      </div>
    </>
  );
}

export default function NewProductPage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
      <Suspense fallback={<div className="h-64 animate-pulse rounded-3xl bg-neutral-100" />}>
        <NewProduct />
      </Suspense>
    </main>
  );
}
