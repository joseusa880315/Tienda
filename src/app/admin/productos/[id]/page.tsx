import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminProductForm } from "@/components/admin-product-form";

type Props = { params: Promise<{ id: string }> };

async function EditProduct({ params }: Props) {
  const user = await getCurrentUser();
  const { id } = await params;
  if (!user) redirect("/admin/login");
  if (user.role !== "admin") redirect("/cuenta");

  const row = await prisma.product.findUnique({ where: { id } });
  if (!row) notFound();

  let features: string[] = [];
  try {
    const parsed = JSON.parse(row.features);
    features = Array.isArray(parsed) ? parsed.filter((x) => typeof x === "string") : [];
  } catch {
    features = row.features ? row.features.split(",").map((s) => s.trim()).filter(Boolean) : [];
  }

  return (
    <>
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-neutral-500">Admin</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-neutral-900">Editar producto</h1>
      <p className="mt-2 text-neutral-600">Actualiza precio, imagen, descripción y más.</p>
      <div className="mt-8">
        <AdminProductForm
          mode="edit"
          product={{
            id: row.id,
            name: row.name,
            description: row.description,
            price: row.price,
            cost: row.cost,
            compareAtPrice: row.compareAtPrice ?? undefined,
            stock: row.stock,
            category: row.category,
            image: row.image,
            badge: row.badge ?? "",
            features,
            active: row.active,
          }}
        />
      </div>
    </>
  );
}

export default function EditProductPage({ params }: Props) {
  return (
    <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
      <Suspense fallback={<div className="h-64 animate-pulse rounded-3xl bg-neutral-100" />}>
        <EditProduct params={params} />
      </Suspense>
    </main>
  );
}
