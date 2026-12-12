import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Suspense } from "react";
import "./globals.css";
import { CartProvider } from "@/components/cart-context";
import { CurrencyRatesProvider } from "@/components/currency-rates-provider";
import { HeaderServer } from "@/components/header-server";
import { prisma } from "@/lib/prisma";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Tu Tienda | Calidad para tu día a día",
  description:
    "Tienda online de alimentos cárnicos, embutidos, aseo personal y equipos para el hogar y la cocina.",
};

async function Footer() {
  const setting = await prisma.storeSetting.findUnique({ where: { key: "storeName" } }).catch(() => null);
  const storeName = setting?.value || "Tu Tienda";
  return (
    <footer className="border-t border-neutral-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-8 text-sm text-neutral-600 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>© 2026 {storeName}. Todos los derechos reservados.</p>
        <p>Precios disponibles en USD y EUR.</p>
      </div>
    </footer>
  );
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-neutral-50 text-neutral-900">
        <Suspense fallback={<div className="min-h-screen bg-neutral-50" />}>
          <CurrencyRatesProvider>
            <CartProvider>
              <div className="flex min-h-screen flex-col">
                <Suspense
                  fallback={
                    <header className="sticky top-0 z-40 border-b border-neutral-200/80 bg-white/90 backdrop-blur">
                      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
                        <div className="flex items-center gap-2">
                          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-700 text-sm font-bold text-white">T</span>
                          <span className="text-lg font-semibold tracking-tight text-neutral-900">Tu Tienda</span>
                        </div>
                      </div>
                    </header>
                  }
                >
                  <HeaderServer />
                </Suspense>
                <div className="flex-1">{children}</div>
                <Suspense fallback={<footer className="border-t border-neutral-200 bg-white"><div className="mx-auto max-w-6xl px-4 py-8 text-sm text-neutral-600 sm:px-6">© 2026 Tu Tienda.</div></footer>}>
                  <Footer />
                </Suspense>
              </div>
            </CartProvider>
          </CurrencyRatesProvider>
        </Suspense>
      </body>
    </html>
  );
}
