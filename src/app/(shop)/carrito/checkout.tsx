"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { Minus, Plus, Trash2 } from "lucide-react";
import { placeOrder } from "@/app/actions";
import { useCart } from "@/components/cart/cart-context";
import { ProductImage } from "@/components/product-image";
import { formatPrice } from "@/lib/format";

export function Checkout({ shippingNote }: { shippingNote: string }) {
  const { lines, subtotal, setQty, remove, clear, ready } = useCart();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<{ code: string; url: string } | null>(null);

  if (done) {
    return (
      <div className="mt-10 rounded-3xl border border-line bg-ink-2 p-8 text-center md:p-14">
        <p className="font-display text-6xl text-yellow">¡Pedido {done.code}!</p>
        <p className="mx-auto mt-4 max-w-md text-sm text-muted">
          Si WhatsApp no se abrió solo, usa el botón. Solo tienes que presionar enviar en el chat.
        </p>
        <a href={done.url} target="_blank" rel="noreferrer" className="btn-primary mt-8 py-4">
          Abrir WhatsApp
        </a>
        <div className="mt-6">
          <Link href="/tienda" className="text-xs font-semibold tracking-wider text-muted uppercase hover:text-cream">
            Seguir comprando
          </Link>
        </div>
      </div>
    );
  }

  if (ready && lines.length === 0) {
    return (
      <div className="mt-10 rounded-3xl border border-dashed border-line py-24 text-center">
        <p className="font-display text-5xl text-violet">Tu carrito está vacío</p>
        <Link href="/tienda" className="btn-primary mt-6">
          Ir a la tienda
        </Link>
      </div>
    );
  }

  function onSubmit(formData: FormData) {
    setError(null);
    const customer = {
      name: String(formData.get("name") ?? ""),
      phone: String(formData.get("phone") ?? ""),
      city: String(formData.get("city") ?? ""),
      address: String(formData.get("address") ?? ""),
      notes: String(formData.get("notes") ?? ""),
    };
    startTransition(async () => {
      const res = await placeOrder({
        items: lines.map((l) => ({ productId: l.productId, qty: l.qty })),
        customer,
      });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      clear();
      setDone({ code: res.code, url: res.url });
      window.location.href = res.url;
    });
  }

  return (
    <div className="mt-10 grid gap-8 lg:grid-cols-[1.2fr_1fr]">
      <form action={onSubmit} className="space-y-5 rounded-3xl border border-line bg-ink-2 p-6 md:p-8">
        <h2 className="font-display text-3xl">Tus datos</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="name" className="label">Nombre *</label>
            <input id="name" name="name" required autoComplete="name" className="field" />
          </div>
          <div>
            <label htmlFor="phone" className="label">Celular *</label>
            <input id="phone" name="phone" required type="tel" autoComplete="tel" className="field" />
          </div>
          <div>
            <label htmlFor="city" className="label">Ciudad / municipio *</label>
            <input id="city" name="city" required autoComplete="address-level2" className="field" />
          </div>
          <div>
            <label htmlFor="address" className="label">Dirección</label>
            <input id="address" name="address" autoComplete="street-address" className="field" />
          </div>
        </div>
        <div>
          <label htmlFor="notes" className="label">Notas (colores, tallas, personalización…)</label>
          <textarea id="notes" name="notes" rows={3} className="field resize-none" />
        </div>
        {error && (
          <p role="alert" className="rounded-2xl bg-pink/15 px-4 py-3 text-sm text-pink">
            {error}
          </p>
        )}
        <button type="submit" disabled={pending || !ready} className="btn-primary w-full py-4">
          {pending ? "Preparando tu pedido…" : "Enviar pedido por WhatsApp"}
        </button>
        <p className="text-xs text-muted">{shippingNote}</p>
      </form>

      <aside className="h-fit rounded-3xl border border-line p-6 md:p-8 lg:sticky lg:top-28">
        <h2 className="font-display text-3xl">Resumen</h2>
        <ul className="mt-4 divide-y divide-line">
          {lines.map((l) => (
            <li key={l.productId} className="flex items-center gap-4 py-4">
              <div className="relative size-16 shrink-0 overflow-hidden rounded-2xl">
                <ProductImage src={l.image} alt={l.name} sizes="64px" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold uppercase">{l.name}</p>
                <div className="mt-2 flex items-center gap-3">
                  <div className="flex items-center rounded-full border border-line">
                    <button type="button" className="grid size-7 place-items-center text-muted hover:text-cream" onClick={() => setQty(l.productId, l.qty - 1)} aria-label="Restar uno">
                      <Minus className="size-3" />
                    </button>
                    <span className="w-6 text-center text-xs tabular-nums">{l.qty}</span>
                    <button type="button" className="grid size-7 place-items-center text-muted hover:text-cream" onClick={() => setQty(l.productId, l.qty + 1)} aria-label="Sumar uno">
                      <Plus className="size-3" />
                    </button>
                  </div>
                  <button type="button" onClick={() => remove(l.productId)} className="text-muted hover:text-pink" aria-label={`Quitar ${l.name}`}>
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </div>
              <span className="text-sm font-semibold">{formatPrice(l.price * l.qty)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-4 space-y-2 border-t border-line pt-4 text-sm">
          <div className="flex justify-between text-muted">
            <span>Envío</span>
            <span>Se confirma por WhatsApp</span>
          </div>
          <div className="flex justify-between text-lg font-bold">
            <span>Subtotal</span>
            <span className="text-yellow">{formatPrice(subtotal)}</span>
          </div>
        </div>
      </aside>
    </div>
  );
}
