import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { RegisterForm } from "@/components/register-form";

export const metadata: Metadata = {
  title: "Crear cuenta | Tu Tienda",
};

async function RegisterGate() {
  const user = await getCurrentUser();
  if (user) redirect("/cuenta");
  return <RegisterForm />;
}

export default function RegistroPage() {
  return (
    <main className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <Suspense fallback={<div className="h-96 animate-pulse rounded-3xl bg-neutral-100" />}>
        <RegisterGate />
      </Suspense>
    </main>
  );
}
