import type { Currency } from "./format";

export type PaymentMethod = {
  id: string;
  label: string;
  description: string;
};

export const PAYMENT_METHODS: Record<Currency, PaymentMethod[]> = {
  EUR: [
    {
      id: "card",
      label: "Tarjeta de crédito/débito",
      description: "Visa, Mastercard o Maestro.",
    },
    {
      id: "bizum",
      label: "Bizum",
      description: "Pago instantáneo desde tu app bancaria (España).",
    },
    {
      id: "paypal",
      label: "PayPal",
      description: "Paga con tu cuenta PayPal de forma segura.",
    },
    {
      id: "payer",
      label: "Payer",
      description: "Paga de forma rápida y segura con Payer.",
    },
    {
      id: "bank_transfer",
      label: "Transferencia bancaria",
      description: "Te mostraremos los datos para completar la transferencia.",
    },
  ],
  USD: [
    {
      id: "card",
      label: "Credit / Debit Card",
      description: "Visa, Mastercard, American Express or Discover.",
    },
    {
      id: "paypal",
      label: "PayPal",
      description: "Pay securely with your PayPal account.",
    },
    {
      id: "zelle",
      label: "Zelle",
      description: "Send a fast bank transfer with Zelle.",
    },
    {
      id: "apple_pay",
      label: "Apple Pay",
      description: "Fast checkout with Apple Pay.",
    },
    {
      id: "google_pay",
      label: "Google Pay",
      description: "Fast checkout with Google Pay.",
    },
    {
      id: "bnpl",
      label: "Buy Now, Pay Later",
      description: "Pay in installments with Affirm/Klarna/Afterpay.",
    },
  ],
};

export function getPaymentMethods(currency: Currency): PaymentMethod[] {
  return PAYMENT_METHODS[currency];
}

export function getPaymentMethodLabel(currency: Currency, id: string): string {
  return PAYMENT_METHODS[currency].find((m) => m.id === id)?.label ?? id;
}
