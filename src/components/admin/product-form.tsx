"use client";

import Image from "next/image";
import { useActionState, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ImagePlus, X } from "lucide-react";
import { saveProduct } from "@/app/admin/actions";
import type { Category, Product } from "@/lib/types";

export function ProductForm({
  product,
  categories,
  justCreated,
}: {
  product?: Product;
  categories: Category[];
  justCreated?: boolean;
}) {
  const [state, action, pending] = useActionState(
    saveProduct,
    justCreated ? { ok: true, message: "Producto creado ✔" } : null,
  );
  const [images, setImages] = useState<string[]>(product?.images ?? []);
  const [previews, setPreviews] = useState<string[]>([]);
  const [stockMode, setStockMode] = useState(product?.stock === null ? "pedido" : "unidades");
  const fileRef = useRef<HTMLInputElement>(null);

  // Tras guardar, sincronizar con lo que quedó en el servidor.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sincronizar tras guardar
    setImages(product?.images ?? []);
    setPreviews([]);
    if (fileRef.current) fileRef.current.value = "";
  }, [product?.images]);

  function onFiles(files: FileList | null) {
    previews.forEach(URL.revokeObjectURL);
    setPreviews(files ? Array.from(files).map((f) => URL.createObjectURL(f)) : []);
  }

  function move(i: number, dir: -1 | 1) {
    setImages((imgs) => {
      const next = [...imgs];
      const j = i + dir;
      if (j < 0 || j >= next.length) return imgs;
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  }

  return (
    <form action={action} className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
      {product && <input type="hidden" name="id" value={product.id} />}
      {images.map((img) => (
        <input key={img} type="hidden" name="keepImages" value={img} />
      ))}

      <div className="space-y-6">
        <section className="space-y-5 rounded-3xl border border-line bg-ink-2 p-6">
          <div>
            <label htmlFor="name" className="label">Nombre *</label>
            <input id="name" name="name" required defaultValue={product?.name} className="field" />
          </div>
          <div>
            <label htmlFor="shortDescription" className="label">Descripción corta</label>
            <input
              id="shortDescription"
              name="shortDescription"
              defaultValue={product?.shortDescription}
              placeholder="Una línea que se ve en la ficha"
              className="field"
            />
          </div>
          <div>
            <label htmlFor="description" className="label">Descripción completa</label>
            <textarea
              id="description"
              name="description"
              rows={6}
              defaultValue={product?.description}
              placeholder="Deja una línea en blanco para separar párrafos"
              className="field"
            />
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="materials" className="label">Materiales</label>
              <input id="materials" name="materials" defaultValue={product?.materials} className="field" />
            </div>
            <div>
              <label htmlFor="badge" className="label">Etiqueta</label>
              <input
                id="badge"
                name="badge"
                list="badges"
                defaultValue={product?.badge}
                placeholder="Nuevo, Edición limitada…"
                className="field"
              />
              <datalist id="badges">
                <option value="Nuevo" />
                <option value="Edición limitada" />
                <option value="Hecho a pedido" />
                <option value="Favorito" />
                <option value="Oferta" />
              </datalist>
            </div>
          </div>
        </section>

        <section className="rounded-3xl border border-line bg-ink-2 p-6">
          <h2 className="label">Fotos</h2>
          <p className="mb-4 text-xs text-muted">La primera foto es la portada. JPG, PNG o WEBP de hasta 8 MB.</p>
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
            {images.map((img, i) => (
              <div key={img} className="group relative aspect-square overflow-hidden rounded-2xl border border-line">
                <Image src={img} alt="" fill unoptimized className="object-cover" />
                {i === 0 && (
                  <span className="absolute top-2 left-2 rounded-full bg-yellow px-2 py-0.5 text-[11px] font-bold text-ink uppercase">
                    Portada
                  </span>
                )}
                <div className="absolute inset-x-1 bottom-1 flex justify-between opacity-0 transition group-hover:opacity-100 group-focus-within:opacity-100">
                  <button type="button" onClick={() => move(i, -1)} className="grid size-7 place-items-center rounded-full bg-ink/80" aria-label="Mover a la izquierda">
                    <ArrowLeft className="size-3" />
                  </button>
                  <button type="button" onClick={() => setImages((x) => x.filter((v) => v !== img))} className="grid size-7 place-items-center rounded-full bg-pink text-ink" aria-label="Quitar foto">
                    <X className="size-3" />
                  </button>
                  <button type="button" onClick={() => move(i, 1)} className="grid size-7 place-items-center rounded-full bg-ink/80" aria-label="Mover a la derecha">
                    <ArrowRight className="size-3" />
                  </button>
                </div>
              </div>
            ))}
            {previews.map((src) => (
              <div key={src} className="relative aspect-square overflow-hidden rounded-2xl border border-dashed border-cyan">
                {/* eslint-disable-next-line @next/next/no-img-element -- vista previa local */}
                <img src={src} alt="" className="size-full object-cover" />
                <span className="absolute top-2 left-2 rounded-full bg-cyan px-2 py-0.5 text-[11px] font-bold text-ink uppercase">Nueva</span>
              </div>
            ))}
            <label className="grid aspect-square cursor-pointer place-items-center rounded-2xl border border-dashed border-line text-muted transition hover:border-cream hover:text-cream">
              <span className="flex flex-col items-center gap-1 text-xs font-semibold">
                <ImagePlus className="size-6" /> Agregar
              </span>
              <input
                ref={fileRef}
                type="file"
                name="newImages"
                accept="image/jpeg,image/png,image/webp,image/avif"
                multiple
                className="sr-only"
                onChange={(e) => onFiles(e.target.files)}
              />
            </label>
          </div>
        </section>
      </div>

      <div className="space-y-6">
        <section className="space-y-5 rounded-3xl border border-line bg-ink-2 p-6">
          <div>
            <label htmlFor="categoryId" className="label">Colección *</label>
            <select id="categoryId" name="categoryId" defaultValue={product?.categoryId ?? categories[0]?.id} className="field">
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="price" className="label">Precio (COP) *</label>
              <input id="price" name="price" inputMode="numeric" required defaultValue={product?.price} placeholder="85000" className="field" />
            </div>
            <div>
              <label htmlFor="compareAtPrice" className="label">Precio antes</label>
              <input id="compareAtPrice" name="compareAtPrice" inputMode="numeric" defaultValue={product?.compareAtPrice} placeholder="Opcional" className="field" />
            </div>
          </div>
          <fieldset>
            <legend className="label">Inventario</legend>
            <div className="grid grid-cols-2 gap-2">
              {[
                { v: "unidades", l: "Por unidades" },
                { v: "pedido", l: "Hecho a pedido" },
              ].map((o) => (
                <label
                  key={o.v}
                  className={`cursor-pointer rounded-2xl border px-4 py-3 text-center text-xs font-bold uppercase ${
                    stockMode === o.v ? "border-violet bg-violet/20" : "border-line text-muted"
                  }`}
                >
                  <input type="radio" name="stockMode" value={o.v} checked={stockMode === o.v} onChange={() => setStockMode(o.v)} className="sr-only" />
                  {o.l}
                </label>
              ))}
            </div>
            {stockMode === "unidades" && (
              <div className="mt-3">
                <label htmlFor="stock" className="sr-only">Unidades disponibles</label>
                <input id="stock" name="stock" inputMode="numeric" defaultValue={product?.stock ?? 1} className="field" placeholder="Unidades disponibles" />
              </div>
            )}
          </fieldset>
        </section>

        <section className="space-y-3 rounded-3xl border border-line bg-ink-2 p-6">
          <Toggle name="published" label="Publicado en la tienda" defaultChecked={product?.published ?? true} />
          <Toggle name="featured" label="Destacar en el inicio" defaultChecked={product?.featured ?? false} />
        </section>

        <div className="sticky bottom-4 space-y-3 rounded-3xl border border-line bg-ink-3/95 p-4 backdrop-blur">
          {state && (
            <p role="status" className={`text-sm ${state.ok ? "text-cyan" : "text-pink"}`}>
              {state.message}
            </p>
          )}
          <button type="submit" disabled={pending} className="btn-primary w-full py-4">
            {pending ? "Guardando…" : product ? "Guardar cambios" : "Crear producto"}
          </button>
        </div>
      </div>
    </form>
  );
}

function Toggle({ name, label, defaultChecked }: { name: string; label: string; defaultChecked: boolean }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 text-sm font-semibold">
      {label}
      <span className="relative">
        <input type="checkbox" name={name} defaultChecked={defaultChecked} className="peer sr-only" />
        <span className="block h-6 w-11 rounded-full bg-line transition peer-checked:bg-violet peer-focus-visible:outline-2 peer-focus-visible:outline-cyan" />
        <span className="absolute top-1 left-1 size-4 rounded-full bg-cream transition peer-checked:translate-x-5" />
      </span>
    </label>
  );
}
