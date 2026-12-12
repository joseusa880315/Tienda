import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { LoginForm } from "@/components/login-form";

export const metadata: Metadata = {
  title: "Acceso Admin | Tu Tienda",
};

async function AdminLoginGate() {
  const user = await getCurrentUser();
  if (user?.role === "admin") redirect("/admin");
  if (user) redirect("/cuenta");
  return (
    <div>
      <div className="mb-6 rounded-2xl bg-neutral-900 px-5 py-4 text-white">
        <p className="text-sm font-medium text-neutral-300">Acceso privado</p>
        <p className="mt-1 text-lg font-semibold">Panel de administración</p>
      </div>
      <LoginForm nextPath="/admin" />
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <main className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <Suspense fallback={<div className="h-96 animate-pulse rounded-3xl bg-neutral-100" />}>
        <AdminLoginGate />
      </Suspense>
    </main>
  );
}
