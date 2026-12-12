"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export type AdminActionState = {
  error?: string;
  success?: string;
};

function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "")
    .slice(0, 60);
}

export async function updateProductAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  try {
    await requireAdmin();
  } catch {
    return { error: "No autorizado." };
  }

  const id = String(formData.get("id") || "").trim();
  const name = String(formData.get("name") || "").trim();
  const description = String(formData.get("description") || "").trim();
  const price = Number(formData.get("price"));
  const cost = Number(formData.get("cost") || 0);
  const compareAtPriceRaw = String(formData.get("compareAtPrice") || "").trim();
  const compareAtPrice = compareAtPriceRaw ? Number(compareAtPriceRaw) : null;
  const stock = Number(formData.get("stock"));
  const category = String(formData.get("category") || "").trim();
  const image = String(formData.get("image") || "").trim();
  const badge = String(formData.get("badge") || "").trim();
  const featuresRaw = String(formData.get("features") || "").trim();
  const active = formData.get("active") === "on";

  if (!id || !name || !description || !category || !image) {
    return { error: "Completa los campos obligatorios." };
  }
  if (!Number.isFinite(price) || price < 0) {
    return { error: "Precio inválido." };
  }
  if (!Number.isFinite(cost) || cost < 0) {
    return { error: "Costo inválido." };
  }
  if (compareAtPrice !== null && (!Number.isFinite(compareAtPrice) || compareAtPrice <= 0)) {
    return { error: "Precio anterior inválido." };
  }
  if (!Number.isFinite(stock) || stock < 0) {
    return { error: "Stock inválido." };
  }

  const features = featuresRaw
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);

  await prisma.product.update({
    where: { id },
    data: {
      name,
      description,
      price,
      cost,
      compareAtPrice,
      stock: Math.floor(stock),
      category,
      image,
      badge: badge || null,
      features: JSON.stringify(features),
      active,
    },
  });

  revalidatePath("/");
  revalidatePath(`/products/${id}`);
  revalidatePath("/admin");
  revalidatePath("/admin/productos");
  return { success: "Producto actualizado." };
}

export async function createProductAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  try {
    await requireAdmin();
  } catch {
    return { error: "No autorizado." };
  }

  const name = String(formData.get("name") || "").trim();
  const description = String(formData.get("description") || "").trim();
  const price = Number(formData.get("price"));
  const cost = Number(formData.get("cost") || 0);
  const compareAtPriceRaw = String(formData.get("compareAtPrice") || "").trim();
  const compareAtPrice = compareAtPriceRaw ? Number(compareAtPriceRaw) : null;
  const stock = Number(formData.get("stock"));
  const category = String(formData.get("category") || "").trim();
  const image = String(formData.get("image") || "").trim();
  const badge = String(formData.get("badge") || "").trim();
  const featuresRaw = String(formData.get("features") || "").trim();
  const active = formData.get("active") === "on";

  if (!name || !description || !category || !image) {
    return { error: "Completa los campos obligatorios." };
  }
  if (!Number.isFinite(price) || price < 0) {
    return { error: "Precio inválido." };
  }
  if (!Number.isFinite(cost) || cost < 0) {
    return { error: "Costo inválido." };
  }
  if (compareAtPrice !== null && (!Number.isFinite(compareAtPrice) || compareAtPrice <= 0)) {
    return { error: "Precio anterior inválido." };
  }
  if (!Number.isFinite(stock) || stock < 0) {
    return { error: "Stock inválido." };
  }

  const base = slugify(name) || "producto";
  let id = base;
  let n = 1;
  while (await prisma.product.findUnique({ where: { id } })) {
    n += 1;
    id = `${base}-${n}`;
  }

  const features = featuresRaw
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);

  await prisma.product.create({
    data: {
      id,
      name,
      description,
      price,
      cost,
      compareAtPrice,
      stock: Math.floor(stock),
      category,
      image,
      badge: badge || null,
      features: JSON.stringify(features),
      active,
    },
  });

  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/admin/productos");
  redirect(`/admin/productos/${id}?created=1`);
}

export async function deleteProductAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = String(formData.get("id") || "").trim();
  if (!id) return;
  await prisma.product.delete({ where: { id } }).catch(() => null);
  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/admin/productos");
  redirect("/admin/productos");
}

export async function updateStoreSettingsAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  try {
    await requireAdmin();
  } catch {
    return { error: "No autorizado." };
  }

  const storeName = String(formData.get("storeName") || "").trim();
  if (!storeName) return { error: "El nombre de la tienda es obligatorio." };

  await prisma.storeSetting.upsert({
    where: { key: "storeName" },
    update: { value: storeName },
    create: { key: "storeName", value: storeName },
  });

  revalidatePath("/");
  revalidatePath("/admin");
  return { success: "Configuración guardada." };
}

export async function updateCurrencyRatesAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  try {
    await requireAdmin();
  } catch {
    return { error: "No autorizado." };
  }

  const eur = Number(formData.get("rate_EUR"));
  const cup = Number(formData.get("rate_CUP"));

  if (!Number.isFinite(eur) || eur <= 0) {
    return { error: "La tasa EUR debe ser un número mayor que 0." };
  }
  if (!Number.isFinite(cup) || cup <= 0) {
    return { error: "La tasa CUP debe ser un número mayor que 0." };
  }

  await Promise.all([
    prisma.storeSetting.upsert({
      where: { key: "rate_EUR" },
      update: { value: String(eur) },
      create: { key: "rate_EUR", value: String(eur) },
    }),
    prisma.storeSetting.upsert({
      where: { key: "rate_CUP" },
      update: { value: String(cup) },
      create: { key: "rate_CUP", value: String(cup) },
    }),
  ]);

  revalidatePath("/");
  revalidatePath("/cart");
  revalidatePath("/checkout");
  revalidatePath("/admin");
  return { success: "Tasas de cambio guardadas." };
}

export async function uploadProductImageAction(formData: FormData): Promise<{ ok: true; url: string } | { ok: false; error: string }> {
  try {
    await requireAdmin();
  } catch {
    return { ok: false, error: "No autorizado." };
  }

  const file = formData.get("file");
  if (!(file instanceof File) || !file.size) {
    return { ok: false, error: "Selecciona una imagen." };
  }
  if (!file.type.startsWith("image/")) {
    return { ok: false, error: "El archivo debe ser una imagen." };
  }
  if (file.size > 5 * 1024 * 1024) {
    return { ok: false, error: "La imagen debe pesar máximo 5 MB." };
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
  const safeExt = ["jpg", "jpeg", "png", "webp", "gif", "avif"].includes(ext) ? ext : "jpg";
  const name = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${safeExt}`;
  const dir = path.join(process.cwd(), "public", "uploads");
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, name), bytes);

  return { ok: true, url: `/uploads/${name}` };
}
