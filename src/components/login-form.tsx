"use client";

import { useActionState } from "react";
import Link from "next/link";
import { loginAction, type AuthState } from "@/app/actions/auth";

const initialState: AuthState = {};

export function LoginForm({ nextPath }: { nextPath?: string }) {
  const [state, formAction, pending] = useActionState(loginAction, initialState);

  return (
    <form action={formAction} className="rounded-3xl border border-neutral-200 bg-white p-6 sm:p-8">
      <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">Iniciar sesión</h1>
      <p className="mt-2 text-sm text-neutral-600">
        Accede a tu cuenta para ver tus pedidos y comprar más rápido.
      </p>

      <input type="hidden" name="next" value={nextPath || "/cuenta"} />

      <div className="mt-8 space-y-5">
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-neutral-800">Correo electrónico</label>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            className="mt-2 w-full rounded-xl border border-neutral-300 px-4 py-3 text-sm text-neutral-900 outline-none transition focus:border-neutral-900"
            placeholder="tu@correo.com"
          />
        </div>
        <div>
          <label htmlFor="password" className="block text-sm font-medium text-neutral-800">Contraseña</label>
          <input
            id="password"
            name="password"
            type="password"
            required
            autoComplete="current-password"
            className="mt-2 w-full rounded-xl border border-neutral-300 px-4 py-3 text-sm text-neutral-900 outline-none transition focus:border-neutral-900"
            placeholder="Tu contraseña"
          />
        </div>
      </div>

      {state.error && (
        <p className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{state.error}</p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="mt-8 inline-flex w-full items-center justify-center rounded-full bg-neutral-900 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-neutral-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Entrando..." : "Entrar"}
      </button>

      <p className="mt-6 text-center text-sm text-neutral-600">
        ¿No tienes cuenta?{" "}
        <Link href="/registro" className="font-medium text-neutral-900 underline decoration-neutral-300 underline-offset-4">
          Crear cuenta
        </Link>
      </p>
    </form>
  );
}
