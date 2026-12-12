"use client";

import { useActionState, useState } from "react";
import { useRouter } from "next/navigation";
import {
  updateProductAction,
  createProductAction,
  uploadProductImageAction,
  type AdminActionState,
} from "@/app/actions/admin";

type ProductFormData = {
  id?: string;
  name: string;
  description: string;
  price: number;
  cost: number;
  compareAtPrice?: number;
  stock: number;
  category: string;
  image: string;
  badge: string;
  features: string[];
  active: boolean;
};

const initial: AdminActionState = {};

export function AdminProductForm({
  mode,
  product,
}: {
  mode: "create" | "edit";
  product?: ProductFormData;
}) {
  const actionFn = mode === "create" ? createProductAction : updateProductAction;
  const [state, action, pending] = useActionState(actionFn, initial);
  const [image, setImage] = useState(product?.image ?? "");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const router = useRouter();

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadError(null);
    const fd = new FormData();
    fd.append("file", file);
    const result = await uploadProductImageAction(fd);
    if (result.ok) {
      setImage(result.url);
    } else {
      setUploadError(result.error);
    }
    setUploading(false);
    e.target.value = "";
  };

  return (
    <form action={action} className="space-y-6 rounded-3xl border border-neutral-200 bg-white p-6">
      {mode === "edit" && <input type="hidden" name="id" value={product?.id} />}

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="block text-sm font-medium text-neutral-800">Nombre *</label>
          <input name="name" defaultValue={product?.name ?? ""} required className="mt-2 w-full rounded-xl border border-neutral-300 px-4 py-3 text-sm text-neutral-900 placeholder:text-neutral-400 bg-white outline-none focus:border-neutral-900" />
        </div>
        <div>
          <label className="block text-sm font-medium text-neutral-800">Precio de venta (USD base) *</label>
          <input name="price" type="number" step="0.01" min="0" defaultValue={product?.price ?? 0} required className="mt-2 w-full rounded-xl border border-neutral-300 px-4 py-3 text-sm text-neutral-900 placeholder:text-neutral-400 bg-white outline-none focus:border-neutral-900" />
        </div>
        <div>
          <label className="block text-sm font-medium text-neutral-800">Costo (USD) *</label>
          <input name="cost" type="number" step="0.01" min="0" defaultValue={product?.cost ?? 0} required className="mt-2 w-full rounded-xl border border-neutral-300 px-4 py-3 text-sm text-neutral-900 placeholder:text-neutral-400 bg-white outline-none focus:border-neutral-900" />
        </div>
        <div>
          <label className="block text-sm font-medium text-neutral-800">Precio anterior (oferta, opcional)</label>
          <input name="compareAtPrice" type="number" step="0.01" min="0" defaultValue={product?.compareAtPrice ?? ""} className="mt-2 w-full rounded-xl border border-neutral-300 px-4 py-3 text-sm text-neutral-900 placeholder:text-neutral-400 bg-white outline-none focus:border-neutral-900" placeholder="Ej. 99.99" />
        </div>
        <div>
          <label className="block text-sm font-medium text-neutral-800">Cantidad a la venta (stock) *</label>
          <input name="stock" type="number" step="1" min="0" defaultValue={product?.stock ?? 100} required className="mt-2 w-full rounded-xl border border-neutral-300 px-4 py-3 text-sm text-neutral-900 placeholder:text-neutral-400 bg-white outline-none focus:border-neutral-900" placeholder="Ej. 50" />
        </div>
        <div>
          <label className="block text-sm font-medium text-neutral-800">Categoría *</label>
          <input name="category" defaultValue={product?.category ?? ""} required className="mt-2 w-full rounded-xl border border-neutral-300 px-4 py-3 text-sm text-neutral-900 placeholder:text-neutral-400 bg-white outline-none focus:border-neutral-900" placeholder="Ej. Cárnicos, Cocina..." />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-sm font-medium text-neutral-800">Descripción *</label>
          <textarea name="description" defaultValue={product?.description ?? ""} required rows={4} className="mt-2 w-full rounded-xl border border-neutral-300 px-4 py-3 text-sm text-neutral-900 placeholder:text-neutral-400 bg-white outline-none focus:border-neutral-900" />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-sm font-medium text-neutral-800">URL de imagen *</label>
          <input name="image" value={image} onChange={(e) => setImage(e.target.value)} required className="mt-2 w-full rounded-xl border border-neutral-300 px-4 py-3 text-sm text-neutral-900 placeholder:text-neutral-400 bg-white outline-none focus:border-neutral-900" placeholder="https://... o /uploads/..." />
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <label className="inline-flex cursor-pointer items-center rounded-full border border-neutral-300 px-4 py-2 text-sm font-medium text-neutral-800 hover:border-neutral-900">
              {uploading ? "Subiendo..." : "Subir imagen"}
              <input type="file" accept="image/*" className="hidden" onChange={handleUpload} disabled={uploading} />
            </label>
            <span className="text-xs text-neutral-500">PNG/JPG/WEBP, máx. 5 MB</span>
          </div>
          {uploadError && <p className="mt-2 text-sm text-red-600">{uploadError}</p>}
          {image && (
            <div className="mt-4 overflow-hidden rounded-2xl bg-neutral-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={image} alt="Vista previa" className="h-48 w-full object-cover" />
            </div>
          )}
        </div>
        <div>
          <label className="block text-sm font-medium text-neutral-800">Etiqueta (opcional)</label>
          <input name="badge" defaultValue={product?.badge ?? ""} className="mt-2 w-full rounded-xl border border-neutral-300 px-4 py-3 text-sm text-neutral-900 placeholder:text-neutral-400 bg-white outline-none focus:border-neutral-900" placeholder="Ej. Nuevo, Oferta" />
        </div>
        <div className="flex items-end pb-2">
          <label className="inline-flex items-center gap-3 text-sm font-medium text-neutral-800">
            <input type="checkbox" name="active" defaultChecked={product?.active ?? true} className="h-4 w-4 accent-neutral-900" />
            Producto activo (visible en tienda)
          </label>
        </div>
        <div className="sm:col-span-2">
          <label className="block text-sm font-medium text-neutral-800">Características (una por línea)</label>
          <textarea name="features" defaultValue={(product?.features ?? []).join("\n")} rows={4} className="mt-2 w-full rounded-xl border border-neutral-300 px-4 py-3 text-sm text-neutral-900 placeholder:text-neutral-400 bg-white outline-none focus:border-neutral-900" placeholder={"Ej.\n600 W de potencia\nVaso 1.5 L"} />
        </div>
      </div>

      {state.error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{state.error}</p>}
      {state.success && <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{state.success}</p>}

      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={pending} className="inline-flex rounded-full bg-neutral-900 px-6 py-3 text-sm font-semibold text-white hover:bg-neutral-700 disabled:opacity-60">
          {pending ? "Guardando..." : mode === "create" ? "Crear producto" : "Guardar cambios"}
        </button>
        <button type="button" onClick={() => router.push("/admin/productos")} className="inline-flex rounded-full border border-neutral-300 px-6 py-3 text-sm font-semibold text-neutral-900 hover:border-neutral-900">
          Volver
        </button>
      </div>
    </form>
  );
}
