"use server";

import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export type PlaceOrderInput = {
  customer: {
    name: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    notes?: string;
  };
  currency: "USD" | "EUR";
  paymentMethod: string;
  total: number;
  items: {
    productId: string;
    name: string;
    price: number;
    quantity: number;
  }[];
};

export type PlaceOrderResult =
  | { ok: true; orderId: string }
  | { ok: false; error: string };

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

const ALLOWED_PAYMENT_METHODS: Record<string, string[]> = {
  EUR: ["card", "bizum", "paypal", "payer", "bank_transfer"],
  USD: ["card", "paypal", "zelle", "apple_pay", "google_pay", "bnpl"],
};

export async function placeOrderAction(input: PlaceOrderInput): Promise<PlaceOrderResult> {
  const { customer, currency, paymentMethod, total, items } = input;

  if (!customer.name || !customer.email || !customer.phone || !customer.address || !customer.city) {
    return { ok: false, error: "Completa todos los campos obligatorios." };
  }
  if (!isValidEmail(customer.email)) {
    return { ok: false, error: "Correo electrónico inválido." };
  }
  if (!items.length) {
    return { ok: false, error: "El carrito está vacío." };
  }
  if (!["USD", "EUR"].includes(currency)) {
    return { ok: false, error: "Moneda no válida." };
  }
  const allowed = ALLOWED_PAYMENT_METHODS[currency] || [];
  if (!paymentMethod || !allowed.includes(paymentMethod)) {
    return { ok: false, error: "Selecciona un método de pago válido." };
  }
  if (!Number.isFinite(total) || total <= 0) {
    return { ok: false, error: "Total inválido." };
  }

  const user = await getCurrentUser();

  const dbProducts = await prisma.product.findMany({
    where: { id: { in: items.map((i) => i.productId) } },
    select: { id: true, cost: true },
  });
  const costMap = new Map(dbProducts.map((p) => [p.id, p.cost]));

  const order = await prisma.order.create({
    data: {
      userId: user?.id ?? null,
      customerName: customer.name.trim(),
      customerEmail: customer.email.trim().toLowerCase(),
      customerPhone: customer.phone.trim(),
      address: customer.address.trim(),
      city: customer.city.trim(),
      notes: customer.notes?.trim() || null,
      currency,
      paymentMethod,
      total,
      status: "pending_payment",
      items: {
        create: items.map((item) => ({
          productId: item.productId,
          name: item.name,
          price: item.price,
          cost: costMap.get(item.productId) ?? 0,
          quantity: item.quantity,
        })),
      },
    },
    select: { id: true },
  });

  return { ok: true, orderId: order.id };
}

export async function getMyOrders() {
  const user = await getCurrentUser();
  if (!user) return [];
  return prisma.order.findMany({
    where: { userId: user.id },
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });
}

export async function getOrderById(orderId: string) {
  return prisma.order.findUnique({
    where: { id: orderId },
    include: { items: true },
  });
}

export async function confirmOrderPaymentAction(formData: FormData) {
  const orderId = String(formData.get("orderId") || "");
  if (!orderId) return;
  await prisma.order.update({
    where: { id: orderId },
    data: { status: "payment_submitted" },
  }).catch(() => null);
}
