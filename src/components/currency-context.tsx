"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { DEFAULT_CURRENCY, DEFAULT_RATES, type Currency } from "@/lib/format";

type Rates = Partial<Record<Currency, number>>;

type CurrencyContextValue = {
  currency: Currency;
  setCurrency: (currency: Currency) => void;
  rates: Rates;
};

const CurrencyContext = createContext<CurrencyContextValue | null>(null);
const STORAGE_KEY = "tienda-currency";

export function CurrencyProvider({
  children,
  rates,
}: {
  children: ReactNode;
  rates?: Rates;
}) {
  const [currency, setCurrencyState] = useState<Currency>(DEFAULT_CURRENCY);
  const effectiveRates = rates ?? DEFAULT_RATES;

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === "USD" || stored === "EUR") {
      setCurrencyState(stored);
    }
  }, []);

  const setCurrency = (c: Currency) => {
    if (c !== "USD" && c !== "EUR") return;
    setCurrencyState(c);
    window.localStorage.setItem(STORAGE_KEY, c);
  };

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency, rates: effectiveRates }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency(): CurrencyContextValue {
  const ctx = useContext(CurrencyContext);
  if (!ctx) throw new Error("useCurrency debe usarse dentro de CurrencyProvider");
  return ctx;
}
