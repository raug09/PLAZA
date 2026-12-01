"use client";

import Image from "next/image";
import { useActionState, useState, useTransition } from "react";
import { ArrowDown, ArrowUp, Trash2 } from "lucide-react";
import {
  deleteCategory,
  deleteFaq,
  moveCategory,
  moveFaq,
  saveCategory,
  saveFaq,
  savePost,
  saveSettings,
  type ActionState,
} from "@/app/admin/actions";
import type { Accent, Category, Faq, Post, Settings } from "@/lib/types";

function Feedback({ state }: { state: ActionState }) {
  if (!state) return null;
  return (
    <p role="status" className={`text-sm ${state.ok ? "text-cyan" : "text-pink"}`}>
      {state.message}
    </p>
  );
}

const ACCENTS: { value: Accent; label: string; cls: string }[] = [
  { value: "violet", label: "Violeta", cls: "bg-violet" },
  { value: "cyan", label: "Cian", cls: "bg-cyan" },
  { value: "pink", label: "Rosa", cls: "bg-pink" },
  { value: "yellow", label: "Amarillo", cls: "bg-yellow" },
];

/* --------------------------- Colección --------------------------- */

export function CategoryForm({ category, count }: { category?: Category; count?: number }) {
  const [state, action, pending] = useActionState(saveCategory, null);
  const [del, setDel] = useState<ActionState>(null);
  const [busy, start] = useTransition();

  return (
    <form action={action} className="space-y-4 rounded-3xl border border-line bg-ink-2 p-6">
      {category && <input type="hidden" name="id" value={category.id} />}
      <div className="flex items-start justify-between gap-3">
        <h2 className="font-display text-3xl">{category ? category.name : "Nueva colección"}</h2>
        {category && (
          <div className="flex gap-1">
            <button type="button" disabled={busy} onClick={() => start(() => moveCategory(category.id, -1))} className="grid size-8 place-items-center rounded-full border border-line text-muted hover:text-cream" aria-label="Subir">
              <ArrowUp className="size-4" />
            </button>
            <button type="button" disabled={busy} onClick={() => start(() => moveCategory(category.id, 1))} className="grid size-8 place-items-center rounded-full border border-line text-muted hover:text-cream" aria-label="Bajar">
              <ArrowDown className="size-4" />
            </button>
          </div>
        )}
      </div>
      {category && <p className="-mt-2 text-xs text-muted">{count} productos</p>}
      <div>
        <label className="label" htmlFor={`name-${category?.id ?? "new"}`}>Nombre</label>
        <input id={`name-${category?.id ?? "new"}`} name="name" required defaultValue={category?.name} className="field" placeholder="Ej: Cerámica" />
      </div>
      <div>
        <label className="label" htmlFor={`desc-${category?.id ?? "new"}`}>Descripción</label>
        <textarea id={`desc-${category?.id ?? "new"}`} name="description" rows={2} defaultValue={category?.description} className="field" />
      </div>
      <fieldset>
        <legend className="label">Color</legend>
        <div className="flex gap-2">
          {ACCENTS.map((a) => (
            <label key={a.value} className="cursor-pointer">
              <input type="radio" name="accent" value={a.value} defaultChecked={(category?.accent ?? "violet") === a.value} className="peer sr-only" />
              <span className={`block size-9 rounded-full ${a.cls} ring-offset-2 ring-offset-ink-2 peer-checked:ring-2 peer-checked:ring-cream peer-focus-visible:ring-2 peer-focus-visible:ring-cyan`} title={a.label} />
              <span className="sr-only">{a.label}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div>
        <label className="label" htmlFor={`img-${category?.id ?? "new"}`}>Imagen de portada (opcional)</label>
        {category?.image && (
          <div className="mb-2 flex items-center gap-3">
            <div className="relative size-14 overflow-hidden rounded-xl">
              <Image src={category.image} alt="" fill unoptimized className="object-cover" />
            </div>
            <label className="flex items-center gap-2 text-xs text-muted">
              <input type="checkbox" name="removeImage" /> Quitar imagen
            </label>
          </div>
        )}
        <input id={`img-${category?.id ?? "new"}`} type="file" name="image" accept="image/jpeg,image/png,image/webp,image/avif" className="text-xs text-muted file:mr-3 file:rounded-full file:border-0 file:bg-ink-3 file:px-4 file:py-2 file:text-cream" />
      </div>
      <Feedback state={state ?? del} />
      <div className="flex items-center gap-2">
        <button type="submit" disabled={pending} className="btn-primary">
          {pending ? "Guardando…" : category ? "Guardar" : "Crear colección"}
        </button>
        {category && (
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              if (!confirm(`¿Eliminar la colección "${category.name}"?`)) return;
              start(async () => setDel(await deleteCategory(category.id)));
            }}
            className="ml-auto grid size-10 place-items-center rounded-full text-muted hover:text-pink"
            aria-label="Eliminar colección"
          >
            <Trash2 className="size-4" />
          </button>
        )}
      </div>
    </form>
  );
}

/* ------------------------------ FAQ ------------------------------ */

export function FaqForm({ faq }: { faq?: Faq }) {
  const [state, action, pending] = useActionState(saveFaq, null);
  const [busy, start] = useTransition();
  const key = faq?.id ?? "new";
  return (
    <form action={action} className="space-y-3 rounded-3xl border border-line bg-ink-2 p-5">
      {faq && <input type="hidden" name="id" value={faq.id} />}
      <div>
        <label className="label" htmlFor={`q-${key}`}>Pregunta</label>
        <input id={`q-${key}`} name="question" required defaultValue={faq?.question} className="field" />
      </div>
      <div>
        <label className="label" htmlFor={`a-${key}`}>Respuesta</label>
        <textarea id={`a-${key}`} name="answer" required rows={3} defaultValue={faq?.answer} className="field" />
      </div>
      <Feedback state={state} />
      <div className="flex items-center gap-2">
        <button type="submit" disabled={pending} className="btn-primary px-5 py-2.5">
          {pending ? "Guardando…" : faq ? "Guardar" : "Agregar pregunta"}
        </button>
        {faq && (
          <div className="ml-auto flex gap-1">
            <button type="button" disabled={busy} onClick={() => start(() => moveFaq(faq.id, -1))} className="grid size-9 place-items-center rounded-full text-muted hover:text-cream" aria-label="Subir">
              <ArrowUp className="size-4" />
            </button>
            <button type="button" disabled={busy} onClick={() => start(() => moveFaq(faq.id, 1))} className="grid size-9 place-items-center rounded-full text-muted hover:text-cream" aria-label="Bajar">
              <ArrowDown className="size-4" />
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => confirm("¿Eliminar esta pregunta?") && start(() => deleteFaq(faq.id))}
              className="grid size-9 place-items-center rounded-full text-muted hover:text-pink"
              aria-label="Eliminar pregunta"
            >
              <Trash2 className="size-4" />
            </button>
          </div>
        )}
      </div>
    </form>
  );
}

/* ------------------------------ Blog ------------------------------ */

export function PostForm({ post }: { post?: Post }) {
  const [state, action, pending] = useActionState(savePost, null);
  return (
    <form action={action} className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
      {post && <input type="hidden" name="id" value={post.id} />}
      <section className="space-y-5 rounded-3xl border border-line bg-ink-2 p-6">
        <div>
          <label className="label" htmlFor="title">Título *</label>
          <input id="title" name="title" required defaultValue={post?.title} className="field text-lg font-bold" />
        </div>
        <div>
          <label className="label" htmlFor="excerpt">Resumen</label>
          <textarea id="excerpt" name="excerpt" rows={2} defaultValue={post?.excerpt} className="field" />
        </div>
        <div>
          <label className="label" htmlFor="content">Contenido</label>
          <textarea id="content" name="content" rows={16} defaultValue={post?.content} className="field leading-relaxed" placeholder="Deja una línea en blanco entre párrafos." />
        </div>
      </section>
      <div className="space-y-6">
        <section className="space-y-4 rounded-3xl border border-line bg-ink-2 p-6">
          <label className="flex items-center gap-3 text-sm font-semibold">
            <input type="checkbox" name="published" defaultChecked={post?.published ?? true} className="size-4 accent-violet" />
            Publicada
          </label>
          <div>
            <label className="label" htmlFor="cover">Imagen de portada</label>
            {post?.cover && (
              <div className="mb-3 space-y-2">
                <div className="relative aspect-video overflow-hidden rounded-2xl">
                  <Image src={post.cover} alt="" fill unoptimized className="object-cover" />
                </div>
                <label className="flex items-center gap-2 text-xs text-muted">
                  <input type="checkbox" name="removeCover" /> Quitar portada
                </label>
              </div>
            )}
            <input id="cover" type="file" name="cover" accept="image/jpeg,image/png,image/webp,image/avif" className="text-xs text-muted file:mr-3 file:rounded-full file:border-0 file:bg-ink-3 file:px-4 file:py-2 file:text-cream" />
          </div>
        </section>
        <div className="space-y-3 rounded-3xl border border-line bg-ink-3 p-4">
          <Feedback state={state} />
          <button type="submit" disabled={pending} className="btn-primary w-full py-4">
            {pending ? "Guardando…" : post ? "Guardar cambios" : "Crear entrada"}
          </button>
        </div>
      </div>
    </form>
  );
}

/* ---------------------------- Ajustes ---------------------------- */

export function SettingsForm({ settings }: { settings: Settings }) {
  const [state, action, pending] = useActionState(saveSettings, null);
  const field = (name: keyof Settings, label: string, opts: { hint?: string; area?: boolean; type?: string } = {}) => (
    <div>
      <label className="label" htmlFor={name}>{label}</label>
      {opts.area ? (
        <textarea id={name} name={name} rows={3} defaultValue={settings[name]} className="field" />
      ) : (
        <input id={name} name={name} type={opts.type ?? "text"} defaultValue={settings[name]} className="field" />
      )}
      {opts.hint && <p className="mt-1 text-xs text-muted">{opts.hint}</p>}
    </div>
  );

  return (
    <form action={action} className="grid gap-6 xl:grid-cols-2">
      <section className="space-y-5 rounded-3xl border border-line bg-ink-2 p-6">
        <h2 className="font-display text-3xl">Contacto</h2>
        {field("whatsapp", "WhatsApp de pedidos *", { hint: "Con indicativo de país y sin espacios. Ej: 573001234567", type: "tel" })}
        {field("instagram", "Instagram (enlace)", { type: "url" })}
        {field("tiktok", "TikTok (enlace)", { type: "url" })}
        {field("email", "Correo", { type: "email" })}
        {field("location", "Ubicación")}
      </section>
      <section className="space-y-5 rounded-3xl border border-line bg-ink-2 p-6">
        <h2 className="font-display text-3xl">Textos de la tienda</h2>
        {field("announcement", "Barra de anuncio", { hint: "Déjala vacía para ocultarla." })}
        {field("heroTitle", "Título principal", { hint: "Usa un punto para partirlo en dos líneas: la segunda sale en amarillo." })}
        {field("heroSubtitle", "Texto bajo el título", { area: true })}
        {field("shippingNote", "Nota de envíos", { area: true })}
      </section>
      <section id="legal" className="scroll-mt-24 space-y-5 rounded-3xl border border-line bg-ink-2 p-6 xl:col-span-2">
        <div>
          <h2 className="font-display text-3xl">Datos legales</h2>
          <p className="mt-1 text-sm text-muted">
            Identifican al responsable de los datos personales en la Política de Tratamiento de Datos (Ley 1581 de
            2012) y en el pie de cada boletín. Son públicos.
          </p>
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          {field("legalName", "Nombre completo del responsable", { hint: "Persona natural que opera PLAZA." })}
          {field("legalId", "Documento de identidad", { hint: "Ej: C.C. 1.234.567.890 o tu RUT. Aparece en la política." })}
          {field("legalAddress", "Dirección de contacto", { hint: "Dirección física para notificaciones." })}
          {field("privacyEmail", "Correo para datos personales", { type: "email", hint: "Si lo dejas vacío se usa el correo de contacto." })}
        </div>
      </section>
      <div className="flex items-center gap-4 xl:col-span-2">
        <button type="submit" disabled={pending} className="btn-primary px-8 py-4">
          {pending ? "Guardando…" : "Guardar ajustes"}
        </button>
        <Feedback state={state} />
      </div>
    </form>
  );
}
