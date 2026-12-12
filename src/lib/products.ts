import { prisma } from "./prisma";
import type { Product } from "./types";

function parseFeatures(value: string): string[] {
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === "string") : [];
  } catch {
    return value ? value.split(",").map((s) => s.trim()).filter(Boolean) : [];
  }
}

type ProductRow = {
  id: string;
  name: string;
  description: string;
  price: number;
  compareAtPrice: number | null;
  stock: number;
  category: string;
  image: string;
  badge: string | null;
  features: string;
  reviews?: { rating: number }[];
};

function toProduct(row: ProductRow): Product {
  const ratings = row.reviews?.map((r) => r.rating) ?? [];
  const ratingCount = ratings.length;
  const ratingAverage = ratingCount
    ? Math.round((ratings.reduce((a, b) => a + b, 0) / ratingCount) * 10) / 10
    : undefined;
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    price: row.price,
    compareAtPrice: row.compareAtPrice ?? undefined,
    stock: row.stock,
    category: row.category,
    image: row.image,
    badge: row.badge ?? undefined,
    features: parseFeatures(row.features),
    ratingAverage,
    ratingCount,
  };
}

const withReviews = { reviews: { select: { rating: true } } } as const;

export async function getProducts(): Promise<Product[]> {
  const rows = await prisma.product.findMany({
    where: { active: true },
    orderBy: { createdAt: "asc" },
    include: withReviews,
  });
  return rows.map(toProduct);
}

export async function getAllProducts(): Promise<Product[]> {
  const rows = await prisma.product.findMany({ orderBy: { createdAt: "asc" }, include: withReviews });
  return rows.map(toProduct);
}

export async function getProductById(id: string): Promise<Product | undefined> {
  const row = await prisma.product.findUnique({ where: { id }, include: withReviews });
  return row && row.active ? toProduct(row) : undefined;
}

export async function getProductByIdAdmin(id: string) {
  const row = await prisma.product.findUnique({ where: { id } });
  if (!row) return undefined;
  return {
    ...row,
    compareAtPrice: row.compareAtPrice ?? undefined,
    badge: row.badge ?? undefined,
    features: parseFeatures(row.features),
  };
}

export async function getCategories(): Promise<string[]> {
  const rows = await prisma.product.findMany({
    where: { active: true },
    select: { category: true },
  });
  return ["Todos", ...Array.from(new Set(rows.map((r) => r.category)))];
}

export async function getRelatedProducts(category: string, excludeId: string): Promise<Product[]> {
  const rows = await prisma.product.findMany({
    where: { active: true, category, id: { not: excludeId } },
    take: 4,
    include: withReviews,
  });
  return rows.map(toProduct);
}
