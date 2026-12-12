export type Currency = "USD" | "EUR";

export type CurrencyConfig = {
  code: Currency;
  label: string;
  locale: string;
  rate: number; // units per 1 USD
};

export const DEFAULT_RATES: Record<Currency, number> = {
  USD: 1,
  EUR: 0.92,
};

export const CURRENCIES: CurrencyConfig[] = [
  { code: "USD", label: "USD ($)", locale: "en-US", rate: DEFAULT_RATES.USD },
  { code: "EUR", label: "EUR (€)", locale: "es-ES", rate: DEFAULT_RATES.EUR },
];

export const DEFAULT_CURRENCY: Currency = "USD";

export function getCurrencyConfig(
  currency: Currency,
  rates?: Partial<Record<Currency, number>>,
): CurrencyConfig {
  const base = CURRENCIES.find((c) => c.code === currency) ?? CURRENCIES[0];
  const rate = rates?.[base.code];
  return { ...base, rate: typeof rate === "number" && Number.isFinite(rate) && rate > 0 ? rate : base.rate };
}

export function formatPrice(
  priceInUsd: number,
  currency: Currency,
  rates?: Partial<Record<Currency, number>>,
): string {
  const config = getCurrencyConfig(currency, rates);
  const value = priceInUsd * config.rate;
  return new Intl.NumberFormat(config.locale, {
    style: "currency",
    currency: config.code,
  }).format(value);
}
