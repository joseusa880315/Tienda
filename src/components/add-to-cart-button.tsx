"use client";

import { useState } from "react";
import type { Product } from "@/lib/types";
import { useCart } from "./cart-context";

export function AddToCartButton({
  product,
  quantity = 1,
  className = "",
}: {
  product: Product;
  quantity?: number;
  className?: string;
}) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);

  const handleAdd = () => {
    addItem(product, quantity);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1200);
  };

  return (
    <button
      type="button"
      onClick={handleAdd}
      className={`inline-flex items-center justify-center rounded-full bg-neutral-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-neutral-700 active:scale-[0.98] ${className}`}
    >
      {added ? "¡Agregado!" : "Agregar al carrito"}
    </button>
  );
}
