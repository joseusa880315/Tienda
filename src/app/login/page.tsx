import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { LoginForm } from "@/components/login-form";

export const metadata: Metadata = {
  title: "Iniciar sesión | Tu Tienda",
};

type Props = {
  searchParams: Promise<{ next?: string }>;
};

async function LoginGate({ searchParams }: Props) {
  const user = await getCurrentUser();
  if (user) redirect("/cuenta");
  const { next } = await searchParams;
  const nextPath = typeof next === "string" ? next : undefined;
  return <LoginForm nextPath={nextPath} />;
}

export default function LoginPage({ searchParams }: Props) {
  return (
    <main className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <Suspense fallback={<div className="h-96 animate-pulse rounded-3xl bg-neutral-100" />}>
        <LoginGate searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
