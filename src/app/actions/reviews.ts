"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export type ReviewState = { error?: string; success?: string };

export async function createReviewAction(_prev: ReviewState, formData: FormData): Promise<ReviewState> {
  const user = await getCurrentUser();
  if (!user) return { error: "Inicia sesión para dejar una reseña." };

  const productId = String(formData.get("productId") || "");
  const rating = Number(formData.get("rating"));
  const comment = String(formData.get("comment") || "").trim();

  if (!productId) return { error: "Producto inválido." };
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return { error: "Selecciona una calificación de 1 a 5." };
  if (comment.length < 3) return { error: "Escribe un comentario un poco más detallado." };
  if (comment.length > 1000) return { error: "El comentario es demasiado largo." };

  const product = await prisma.product.findUnique({ where: { id: productId }, select: { id: true } });
  if (!product) return { error: "Producto no encontrado." };

  await prisma.review.create({
    data: {
      productId,
      userId: user.id,
      userName: user.name,
      rating,
      comment,
    },
  });

  revalidatePath(`/products/${productId}`);
  revalidatePath("/");
  return { success: "Gracias por tu reseña." };
}
