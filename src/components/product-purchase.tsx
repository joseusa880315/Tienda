"use client";

import { useState } from "react";
import type { Product } from "@/lib/types";
import { useCart } from "./cart-context";

export function ProductPurchase({ product }: { product: Product }) {
  const { addItem } = useCart();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const handleAdd = () => {
    addItem(product, qty);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1200);
  };

  return (
    <div className="mt-8 space-y-4">
      <div className="flex items-center gap-4">
        <span className="text-sm font-medium text-neutral-700">Cantidad</span>
        <div className="inline-flex items-center rounded-full border border-neutral-300 bg-white">
          <button
            type="button"
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            className="h-10 w-10 rounded-full text-lg text-neutral-700 transition hover:bg-neutral-100"
            aria-label="Disminuir cantidad"
          >
            −
          </button>
          <span className="w-10 text-center text-sm font-medium text-neutral-900">
            {qty}
          </span>
          <button
            type="button"
            onClick={() => setQty((q) => Math.min(99, q + 1))}
            className="h-10 w-10 rounded-full text-lg text-neutral-700 transition hover:bg-neutral-100"
            aria-label="Aumentar cantidad"
          >
            +
          </button>
        </div>
      </div>

      <button
        type="button"
        onClick={handleAdd}
        className="inline-flex w-full items-center justify-center rounded-full bg-neutral-900 px-8 py-3.5 text-sm font-semibold text-white transition hover:bg-neutral-700 active:scale-[0.99] sm:w-auto"
      >
        {added ? "¡Agregado al carrito!" : "Agregar al carrito"}
      </button>
    </div>
  );
}
