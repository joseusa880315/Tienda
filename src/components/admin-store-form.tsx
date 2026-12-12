"use client";

import { useActionState } from "react";
import { updateStoreSettingsAction, type AdminActionState } from "@/app/actions/admin";

const initial: AdminActionState = {};

export function AdminStoreForm({ storeName }: { storeName: string }) {
  const [state, action, pending] = useActionState(updateStoreSettingsAction, initial);
  return (
    <form action={action} className="rounded-3xl border border-neutral-200 bg-white p-6">
      <h2 className="text-lg font-semibold text-neutral-900">Configuración de la tienda</h2>
      <p className="mt-2 text-sm text-neutral-600">Cambia el nombre que se muestra en la tienda.</p>
      <div className="mt-5">
        <label htmlFor="storeName" className="block text-sm font-medium text-neutral-800">Nombre de la tienda</label>
        <input
          id="storeName"
          name="storeName"
          defaultValue={storeName}
          required
          className="mt-2 w-full rounded-xl border border-neutral-300 px-4 py-3 text-sm text-neutral-900 placeholder:text-neutral-400 bg-white outline-none focus:border-neutral-900"
        />
      </div>
      {state.error && <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{state.error}</p>}
      {state.success && <p className="mt-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{state.success}</p>}
      <button type="submit" disabled={pending} className="mt-5 inline-flex rounded-full bg-neutral-900 px-6 py-3 text-sm font-semibold text-white hover:bg-neutral-700 disabled:opacity-60">
        {pending ? "Guardando..." : "Guardar cambios"}
      </button>
    </form>
  );
}
