"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Minus, Plus, Trash2, X } from "lucide-react";
import { formatPrice } from "@/lib/format";
import { ProductImage } from "../product-image";
import { useCart } from "./cart-context";

export function CartDrawer() {
  const { open, setOpen, lines, subtotal, setQty, remove } = useCart();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, setOpen]);

  return (
    <div
      className={`fixed inset-0 z-50 ${open ? "" : "pointer-events-none"}`}
      inert={!open}
    >
      <div
        className={`absolute inset-0 bg-ink/70 backdrop-blur-sm transition-opacity ${
          open ? "opacity-100" : "opacity-0"
        }`}
        onClick={() => setOpen(false)}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Carrito"
        className={`absolute top-0 right-0 flex h-full w-full max-w-md flex-col border-l border-line bg-ink-2 transition-transform duration-300 ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-line px-6 py-5">
          <h2 className="font-display text-3xl">Tu carrito</h2>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="grid size-11 place-items-center rounded-full border border-line hover:border-cream"
            aria-label="Cerrar carrito"
          >
            <X className="size-4" />
          </button>
        </div>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
            <p className="font-display text-4xl text-violet">¡Está vacío!</p>
            <p className="text-sm text-muted">Dale una vuelta a la tienda y encuentra tu próxima pieza.</p>
            <Link href="/tienda" className="btn-primary" onClick={() => setOpen(false)}>
              Ir a la tienda
            </Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-line overflow-y-auto px-6">
              {lines.map((l) => (
                <li key={l.productId} className="flex gap-4 py-4">
                  <div className="relative size-20 shrink-0 overflow-hidden rounded-2xl">
                    <ProductImage src={l.image} alt={l.name} sizes="80px" />
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/tienda/${l.slug}`}
                        onClick={() => setOpen(false)}
                        className="line-clamp-2 text-sm font-bold break-words uppercase hover:text-yellow"
                      >
                        {l.name}
                      </Link>
                      <button
                        type="button"
                        onClick={() => remove(l.productId)}
                        className="-m-2 grid size-8 place-items-center rounded-full text-muted hover:text-pink pointer-coarse:size-11"
                        aria-label={`Quitar ${l.name}`}
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center rounded-full border border-line">
                        <button
                          type="button"
                          className="grid size-8 place-items-center text-muted hover:text-cream pointer-coarse:size-11"
                          onClick={() => setQty(l.productId, l.qty - 1)}
                          aria-label="Restar uno"
                        >
                          <Minus className="size-3" />
                        </button>
                        <span className="w-6 text-center text-sm tabular-nums">{l.qty}</span>
                        <button
                          type="button"
                          className="grid size-8 place-items-center text-muted hover:text-cream pointer-coarse:size-11"
                          onClick={() => setQty(l.productId, l.qty + 1)}
                          aria-label="Sumar uno"
                        >
                          <Plus className="size-3" />
                        </button>
                      </div>
                      <span className="text-sm font-semibold">{formatPrice(l.price * l.qty)}</span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="space-y-4 border-t border-line px-6 py-6">
              <div className="flex items-center justify-between">
                <span className="eyebrow">Total sin envío</span>
                <span className="text-xl font-bold">{formatPrice(subtotal)}</span>
              </div>
              <p className="text-xs text-muted">El envío se calcula según tu ciudad y lo confirmamos por WhatsApp.</p>
              <Link href="/carrito" className="btn-primary w-full py-4" onClick={() => setOpen(false)}>
                Finalizar pedido
              </Link>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
