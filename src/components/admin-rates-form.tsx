"use client";

import { useActionState } from "react";
import { updateCurrencyRatesAction, type AdminActionState } from "@/app/actions/admin";

const initial: AdminActionState = {};

export function AdminRatesForm({
  rateEUR,
  rateCUP,
}: {
  rateEUR: number;
  rateCUP: number;
}) {
  const [state, action, pending] = useActionState(updateCurrencyRatesAction, initial);

  return (
    <form action={action} className="rounded-3xl border border-neutral-200 bg-white p-6">
      <h2 className="text-lg font-semibold text-neutral-900">Conversión de monedas</h2>
      <p className="mt-2 text-sm text-neutral-600">
        Configura tus tasas de cambio (referencia interna). La tienda pública solo muestra USD y EUR; la tasa CUP queda guardada aquí para tu control.
      </p>

      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="rate_EUR" className="block text-sm font-medium text-neutral-800">1 USD = EUR</label>
          <input
            id="rate_EUR"
            name="rate_EUR"
            type="number"
            step="0.0001"
            min="0.0001"
            defaultValue={rateEUR}
            required
            className="mt-2 w-full rounded-xl border border-neutral-300 px-4 py-3 text-sm text-neutral-900 placeholder:text-neutral-400 bg-white outline-none focus:border-neutral-900"
          />
        </div>
        <div>
          <label htmlFor="rate_CUP" className="block text-sm font-medium text-neutral-800">1 USD = CUP (referencia Cuba)</label>
          <input
            id="rate_CUP"
            name="rate_CUP"
            type="number"
            step="0.01"
            min="0.01"
            defaultValue={rateCUP}
            required
            className="mt-2 w-full rounded-xl border border-neutral-300 px-4 py-3 text-sm text-neutral-900 placeholder:text-neutral-400 bg-white outline-none focus:border-neutral-900"
          />
        </div>
      </div>

      <p className="mt-4 text-xs leading-5 text-neutral-500">
        Ejemplo: si pones CUP = 320, 10 USD equivalen a 3,200 CUP (para tu gestión interna).
      </p>

      {state.error && <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{state.error}</p>}
      {state.success && <p className="mt-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{state.success}</p>}

      <button
        type="submit"
        disabled={pending}
        className="mt-5 inline-flex rounded-full bg-neutral-900 px-6 py-3 text-sm font-semibold text-white hover:bg-neutral-700 disabled:opacity-60"
      >
        {pending ? "Guardando..." : "Guardar tasas"}
      </button>
    </form>
  );
}
