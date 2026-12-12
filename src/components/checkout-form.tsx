"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "./cart-context";
import { useCurrency } from "./currency-context";
import { formatPrice } from "@/lib/format";
import { getPaymentMethods } from "@/lib/payments";
import { placeOrderAction } from "@/app/actions/orders";

type FormData = {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  notes: string;
};

type CheckoutUser = { name: string; email: string } | null;

export function CheckoutForm({ user }: { user: CheckoutUser }) {
  const { items, total, clearCart, ready } = useCart();
  const { currency, rates } = useCurrency();
  const router = useRouter();
  const [form, setForm] = useState<FormData>({
    name: user?.name ?? "",
    email: user?.email ?? "",
    phone: "",
    address: "",
    city: "",
    notes: "",
  });
  const methods = getPaymentMethods(currency);
  const [paymentMethod, setPaymentMethod] = useState(methods[0]?.id ?? "card");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const available = getPaymentMethods(currency);
    setPaymentMethod((current) =>
      available.some((m) => m.id === current) ? current : (available[0]?.id ?? "card"),
    );
  }, [currency]);

  const shipping = total >= 60 ? 0 : 5.99;
  const grandTotal = total + shipping;

  if (!ready) {
    return <div className="h-40 animate-pulse rounded-2xl bg-neutral-100" />;
  }

  if (items.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-neutral-300 bg-white px-6 py-14 text-center">
        <p className="text-xl font-semibold text-neutral-900">No hay productos para pagar</p>
        <p className="mt-2 text-neutral-600">Agrega productos al carrito antes de finalizar la compra.</p>
        <Link
          href="/#catalogo"
          className="mt-6 inline-flex items-center justify-center rounded-full bg-neutral-900 px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-neutral-700"
        >
          Ver catálogo
        </Link>
      </div>
    );
  }

  const onChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!form.name.trim() || !form.email.trim() || !form.phone.trim() || !form.address.trim() || !form.city.trim()) {
      setError("Por favor completa todos los campos obligatorios.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setError("Ingresa un correo electrónico válido.");
      return;
    }

    setSubmitting(true);

    const result = await placeOrderAction({
      customer: { ...form },
      currency,
      paymentMethod,
      total: grandTotal,
      items: items.map((i) => ({
        productId: i.product.id,
        name: i.product.name,
        price: i.product.price,
        quantity: i.quantity,
      })),
    });

    if (!result.ok) {
      setError(result.error);
      setSubmitting(false);
      return;
    }

    try {
      window.localStorage.setItem(
        "tienda-last-order",
        JSON.stringify({ id: result.orderId, total: grandTotal, currency, paymentMethod, createdAt: new Date().toISOString() }),
      );
    } catch {
      // ignore storage errors
    }

    clearCart();
    router.push(`/checkout/pago?order=${encodeURIComponent(result.orderId)}`);
  };

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_380px] lg:items-start">
      <form onSubmit={handleSubmit} className="rounded-3xl border border-neutral-200 bg-white p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-neutral-900">Datos de entrega</h2>
            <p className="mt-2 text-sm text-neutral-600">
              Completa tu información para confirmar el pedido. (Demostración: no se realiza cobro real.)
            </p>
          </div>
          {!user && (
            <Link
              href="/login?next=/checkout"
              className="text-sm font-medium text-emerald-700 underline decoration-emerald-200 underline-offset-4 hover:text-emerald-800"
            >
              Iniciar sesión
            </Link>
          )}
        </div>

        {user && (
          <div className="mt-6 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            Comprando como <span className="font-medium">{user.name}</span> ({user.email}).
          </div>
        )}

        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="name" className="block text-sm font-medium text-neutral-800">Nombre completo *</label>
            <input id="name" name="name" value={form.name} onChange={onChange} required className="mt-2 w-full rounded-xl border border-neutral-300 px-4 py-3 text-sm text-neutral-900 outline-none transition focus:border-neutral-900" placeholder="Tu nombre" />
          </div>
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-neutral-800">Correo electrónico *</label>
            <input id="email" name="email" type="email" value={form.email} onChange={onChange} required className="mt-2 w-full rounded-xl border border-neutral-300 px-4 py-3 text-sm text-neutral-900 outline-none transition focus:border-neutral-900" placeholder="tu@correo.com" />
          </div>
          <div>
            <label htmlFor="phone" className="block text-sm font-medium text-neutral-800">Teléfono *</label>
            <input id="phone" name="phone" value={form.phone} onChange={onChange} required className="mt-2 w-full rounded-xl border border-neutral-300 px-4 py-3 text-sm text-neutral-900 outline-none transition focus:border-neutral-900" placeholder="+1 555 000 0000" />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="address" className="block text-sm font-medium text-neutral-800">Dirección *</label>
            <input id="address" name="address" value={form.address} onChange={onChange} required className="mt-2 w-full rounded-xl border border-neutral-300 px-4 py-3 text-sm text-neutral-900 outline-none transition focus:border-neutral-900" placeholder="Calle, número, referencia" />
          </div>
          <div>
            <label htmlFor="city" className="block text-sm font-medium text-neutral-800">Ciudad *</label>
            <input id="city" name="city" value={form.city} onChange={onChange} required className="mt-2 w-full rounded-xl border border-neutral-300 px-4 py-3 text-sm text-neutral-900 outline-none transition focus:border-neutral-900" placeholder="Tu ciudad" />
          </div>
          <div>
            <label htmlFor="notes" className="block text-sm font-medium text-neutral-800">Notas (opcional)</label>
            <input id="notes" name="notes" value={form.notes} onChange={onChange} className="mt-2 w-full rounded-xl border border-neutral-300 px-4 py-3 text-sm text-neutral-900 outline-none transition focus:border-neutral-900" placeholder="Indicaciones de entrega" />
          </div>
        </div>

        <div className="mt-10 border-t border-neutral-200 pt-8">
          <h2 className="text-xl font-semibold text-neutral-900">Método de pago</h2>
          <p className="mt-2 text-sm text-neutral-600">
            {currency === "EUR"
              ? "Métodos disponibles para España (EUR)."
              : "Payment methods available for the United States (USD)."}
          </p>

          <div className="mt-5 space-y-3">
            {methods.map((method) => {
              const selected = paymentMethod === method.id;
              return (
                <label
                  key={method.id}
                  className={`flex cursor-pointer items-start gap-4 rounded-2xl border px-4 py-4 transition ${
                    selected ? "border-neutral-900 bg-neutral-50" : "border-neutral-200 hover:border-neutral-400"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={method.id}
                    checked={selected}
                    onChange={() => setPaymentMethod(method.id)}
                    className="mt-1 h-4 w-4 accent-neutral-900"
                  />
                  <div>
                    <p className="text-sm font-medium text-neutral-900">{method.label}</p>
                    <p className="mt-1 text-sm text-neutral-600">{method.description}</p>
                  </div>
                </label>
              );
            })}
          </div>
        </div>

        {error && (
          <p className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
        )}

        <div className="mt-8 flex flex-wrap items-center gap-4">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center rounded-full bg-neutral-900 px-8 py-3.5 text-sm font-semibold text-white transition hover:bg-neutral-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? "Procesando..." : "Confirmar pedido"}
          </button>
          <Link href="/cart" className="text-sm font-medium text-neutral-600 underline decoration-neutral-300 underline-offset-4 hover:text-neutral-900">
            Volver al carrito
          </Link>
        </div>
      </form>

      <div className="rounded-3xl border border-neutral-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-neutral-900">Resumen</h2>
        <ul className="mt-6 space-y-4">
          {items.map((item) => (
            <li key={item.product.id} className="flex items-start justify-between gap-4 text-sm">
              <div>
                <p className="font-medium text-neutral-900">{item.product.name}</p>
                <p className="text-neutral-500">Cantidad: {item.quantity}</p>
              </div>
              <span className="font-medium text-neutral-900">
                {formatPrice(item.product.price * item.quantity, currency, rates)}
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-6 space-y-3 border-t border-neutral-200 pt-4 text-sm">
          <div className="flex items-center justify-between text-neutral-600">
            <span>Subtotal</span>
            <span>{formatPrice(total, currency, rates)}</span>
          </div>
          <div className="flex items-center justify-between text-neutral-600">
            <span>Envío</span>
            <span>{shipping === 0 ? "Gratis" : formatPrice(shipping, currency, rates)}</span>
          </div>
          <div className="flex items-center justify-between text-neutral-600">
            <span>Pago</span>
            <span className="text-right">{methods.find((m) => m.id === paymentMethod)?.label ?? "—"}</span>
          </div>
          <div className="flex items-center justify-between border-t border-neutral-200 pt-3 text-base font-semibold text-neutral-900">
            <span>Total</span>
            <span>{formatPrice(grandTotal, currency, rates)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
