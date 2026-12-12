"use client";

import { formatPrice } from "@/lib/format";
import { useCurrency } from "./currency-context";

export function Price({
  amount,
  className = "",
}: {
  amount: number;
  className?: string;
}) {
  const { currency, rates } = useCurrency();
  return <span className={className}>{formatPrice(amount, currency, rates)}</span>;
}
