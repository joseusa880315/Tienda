import { prisma } from "@/lib/prisma";
import { DEFAULT_RATES, type Currency } from "@/lib/format";
import { CurrencyProvider } from "./currency-context";

async function getRates(): Promise<Record<Currency, number>> {
  try {
    const row = await prisma.storeSetting.findUnique({
      where: { key: "rate_EUR" },
    });
    const eur = row ? Number(row.value) : DEFAULT_RATES.EUR;
    return {
      USD: 1,
      EUR: Number.isFinite(eur) && eur > 0 ? eur : DEFAULT_RATES.EUR,
    };
  } catch {
    return { ...DEFAULT_RATES };
  }
}

export async function CurrencyRatesProvider({ children }: { children: React.ReactNode }) {
  const rates = await getRates();
  return <CurrencyProvider rates={rates}>{children}</CurrencyProvider>;
}
