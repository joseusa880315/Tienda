"use client";

import { useActionState } from "react";
import { createReviewAction, type ReviewState } from "@/app/actions/reviews";

type Review = {
  id: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string | Date;
};

function Stars({ value }: { value: number }) {
  return (
    <div className="flex items-center gap-0.5 text-amber-500">
      {Array.from({ length: 5 }).map((_, i) => (
        <svg key={i} width="14" height="14" viewBox="0 0 24 24" fill={i < value ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.5">
          <path d="m12 3 2.9 5.9 6.5.9-4.7 4.6 1.1 6.5-5.8-3.1-5.8 3.1 1.1-6.5L2.6 9.8l6.5-.9L12 3Z" />
        </svg>
      ))}
    </div>
  );
}

const initial: ReviewState = {};

export function ReviewSection({
  productId,
  reviews,
  canReview,
}: {
  productId: string;
  reviews: Review[];
  canReview: boolean;
}) {
  const [state, action, pending] = useActionState(createReviewAction, initial);

  return (
    <section className="mt-14 border-t border-neutral-200 pt-10">
      <h2 className="text-2xl font-semibold tracking-tight text-neutral-900">Opiniones de clientes</h2>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_380px]">
        <div className="space-y-5">
          {reviews.length === 0 ? (
            <p className="text-neutral-600">Este producto aún no tiene reseñas. Sé el primero en opinar.</p>
          ) : (
            reviews.map((r) => (
              <div key={r.id} className="rounded-2xl border border-neutral-200 bg-white p-5">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="font-medium text-neutral-900">{r.userName}</p>
                    <div className="mt-1"><Stars value={r.rating} /></div>
                  </div>
                  <p className="text-xs text-neutral-500">
                    {new Date(r.createdAt).toLocaleDateString("es-ES")}
                  </p>
                </div>
                <p className="mt-3 text-sm leading-6 text-neutral-700">{r.comment}</p>
              </div>
            ))
          )}
        </div>

        <div className="rounded-2xl border border-neutral-200 bg-white p-6">
          <h3 className="text-lg font-semibold text-neutral-900">Escribe una reseña</h3>
          {!canReview ? (
            <p className="mt-3 text-sm text-neutral-600">Inicia sesión para dejar tu opinión.</p>
          ) : (
            <form action={action} className="mt-5 space-y-4">
              <input type="hidden" name="productId" value={productId} />
              <div>
                <label className="block text-sm font-medium text-neutral-800">Calificación</label>
                <select name="rating" defaultValue="5" className="mt-2 w-full rounded-xl border border-neutral-300 px-4 py-3 text-sm outline-none focus:border-neutral-900">
                  <option value="5">5 - Excelente</option>
                  <option value="4">4 - Muy bueno</option>
                  <option value="3">3 - Bueno</option>
                  <option value="2">2 - Regular</option>
                  <option value="1">1 - Malo</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-800">Comentario</label>
                <textarea name="comment" required rows={4} className="mt-2 w-full rounded-xl border border-neutral-300 px-4 py-3 text-sm outline-none focus:border-neutral-900" placeholder="¿Qué te pareció el producto?" />
              </div>
              {state.error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{state.error}</p>}
              {state.success && <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{state.success}</p>}
              <button type="submit" disabled={pending} className="inline-flex rounded-full bg-neutral-900 px-6 py-3 text-sm font-semibold text-white hover:bg-neutral-700 disabled:opacity-60">
                {pending ? "Enviando..." : "Publicar reseña"}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
