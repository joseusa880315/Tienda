import type { Metadata } from "next";
import { CartPageClient } from "@/components/cart-page-client";

export const metadata: Metadata = {
  title: "Carrito | Tu Tienda",
};

export default function CartPage() {
  return (
    <main>
      <CartPageClient />
    </main>
  );
}
