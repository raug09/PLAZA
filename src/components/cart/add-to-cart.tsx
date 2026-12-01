"use client";

import { useState } from "react";
import { Minus, Plus, ShoppingBag } from "lucide-react";
import { useCart, type CartLine } from "./cart-context";

type Item = Omit<CartLine, "qty">;

export function AddToCartIcon({ item, soldOut }: { item: Item; soldOut?: boolean }) {
  const { add } = useCart();
  return (
    <button
      type="button"
      disabled={soldOut}
      onClick={() => add(item)}
      aria-label={`Agregar ${item.name} al carrito`}
      className="grid size-11 shrink-0 place-items-center rounded-full bg-yellow text-ink transition hover:rotate-12 hover:shadow-[3px_3px_0_var(--color-pink)] disabled:cursor-not-allowed disabled:bg-line disabled:text-muted"
    >
      <Plus className="size-5" strokeWidth={2.5} />
    </button>
  );
}

export function AddToCartPanel({ item, soldOut }: { item: Item; soldOut?: boolean }) {
  const { add } = useCart();
  const [qty, setQty] = useState(1);
  const max = item.maxQty ?? 99;

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex items-center rounded-full border border-line">
        <button
          type="button"
          className="grid size-12 place-items-center text-muted hover:text-cream"
          onClick={() => setQty((q) => Math.max(1, q - 1))}
          aria-label="Restar uno"
        >
          <Minus className="size-4" />
        </button>
        <span className="w-8 text-center font-bold tabular-nums" aria-live="polite">
          {qty}
        </span>
        <button
          type="button"
          className="grid size-12 place-items-center text-muted hover:text-cream"
          onClick={() => setQty((q) => Math.min(max, q + 1))}
          aria-label="Sumar uno"
        >
          <Plus className="size-4" />
        </button>
      </div>
      <button
        type="button"
        disabled={soldOut}
        onClick={() => add(item, qty)}
        className="btn-primary flex-1 py-4"
      >
        <ShoppingBag className="size-4" />
        {soldOut ? "Agotado" : "Agregar al carrito"}
      </button>
    </div>
  );
}
