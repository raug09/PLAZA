"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { formatPrice } from "@/lib/format";
import { PAYMENT_METHODS_TEXT } from "@/lib/shop";
import type { OrderItem } from "@/lib/types";

export interface StoredReceipt {
  code: string;
  url: string;
  items: OrderItem[];
  subtotal: number;
  createdAt: string;
}

const KEY = "plaza-last-order-v1";
const TTL_MS = 24 * 60 * 60 * 1000;
const AUTO_OPEN_SECONDS = 3;

/** Último pedido enviado, guardado 24 h para que no se pierda al volver de WhatsApp. */
export function loadReceipt(): StoredReceipt | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as StoredReceipt & { savedAt: number };
    if (!data?.code || !data?.url?.startsWith("https://wa.me/") || Date.now() - data.savedAt > TTL_MS) {
      localStorage.removeItem(KEY);
      return null;
    }
    return data;
  } catch {
    return null;
  }
}

export function saveReceipt(receipt: StoredReceipt | null) {
  try {
    if (receipt) localStorage.setItem(KEY, JSON.stringify({ ...receipt, savedAt: Date.now() }));
    else localStorage.removeItem(KEY);
  } catch {
    /* almacenamiento no disponible: el recibo vive solo en esta visita */
  }
}

export function Receipt({
  receipt,
  autoOpen,
  onNewOrder,
}: {
  receipt: StoredReceipt;
  autoOpen: boolean;
  onNewOrder: () => void;
}) {
  const [seconds, setSeconds] = useState(autoOpen ? AUTO_OPEN_SECONDS : 0);
  const [cancelled, setCancelled] = useState(false);
  // Si el recibo viene guardado (la persona volvió de WhatsApp), ya se abrió antes.
  const [opened, setOpened] = useState(!autoOpen);
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!autoOpen || cancelled || opened) return;
    if (seconds <= 0) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- marcar como abierto al terminar la cuenta
      setOpened(true);
      window.location.href = receipt.url;
      return;
    }
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [autoOpen, cancelled, opened, seconds, receipt.url]);

  const counting = autoOpen && !cancelled && !opened && seconds > 0;
  const count = receipt.items.reduce((n, i) => n + i.qty, 0);

  return (
    <section aria-labelledby="receipt-title" className="mx-auto mt-10 max-w-2xl rounded-3xl border border-line bg-ink-2 p-6 md:p-10">
      <h2
        id="receipt-title"
        ref={headingRef}
        tabIndex={-1}
        className="font-display text-5xl leading-none text-yellow focus:outline-none md:text-6xl"
      >
        Pedido <span className="numeral tracking-normal whitespace-nowrap">{receipt.code}</span>
      </h2>
      <p className="mt-4 text-base text-cream">
        Quedó registrado. <strong>Solo falta un paso:</strong> presiona <strong>Enviar</strong> en el chat de WhatsApp
        para que nos llegue.
      </p>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
        <a
          href={receipt.url}
          onClick={() => setOpened(true)}
          className="btn-primary py-4"
        >
          {counting ? `Abriendo WhatsApp en ${seconds}…` : "Abrir WhatsApp"} <ArrowUpRight className="size-4" />
        </a>
        {counting && (
          <button
            type="button"
            onClick={() => setCancelled(true)}
            className="btn-ghost py-4"
          >
            Quedarme aquí
          </button>
        )}
      </div>
      <p className="mt-3 text-xs text-muted" aria-live="polite">
        {opened
          ? "¿Cerraste WhatsApp sin enviar el mensaje? Usa el botón de nuevo: el pedido sigue guardado aquí."
          : "Guarda este código: te sirve para hablar de tu pedido con nosotros."}
      </p>

      <ol className="mt-8 space-y-3 border-t border-line pt-6 text-sm text-cream/85">
        <li className="flex gap-3">
          <span className="w-4 shrink-0 font-bold text-pink tabular-nums" aria-hidden>1</span>
          Envías el mensaje con tu pedido por WhatsApp.
        </li>
        <li className="flex gap-3">
          <span className="w-4 shrink-0 font-bold text-pink tabular-nums" aria-hidden>2</span>
          Te confirmamos disponibilidad y el valor del envío a tu ciudad.
        </li>
        <li className="flex gap-3">
          <span className="w-4 shrink-0 font-bold text-pink tabular-nums" aria-hidden>3</span>
          Pagas por {PAYMENT_METHODS_TEXT}, y lo despachamos.
        </li>
      </ol>

      <details className="mt-6 rounded-2xl bg-ink-3 p-4 text-sm">
        <summary className="cursor-pointer font-semibold">
          {count} {count === 1 ? "pieza" : "piezas"} · {formatPrice(receipt.subtotal)} sin envío
        </summary>
        <ul className="mt-3 space-y-1.5 text-cream/85">
          {receipt.items.map((i) => (
            <li key={i.productId} className="flex justify-between gap-4">
              <span className="min-w-0 break-words">
                {i.qty} × {i.name}
              </span>
              <span className="shrink-0 tabular-nums text-muted">{formatPrice(i.qty * i.price)}</span>
            </li>
          ))}
        </ul>
      </details>

      <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm">
        <Link href="/tienda" onClick={onNewOrder} className="font-semibold text-cyan underline-offset-4 hover:underline">
          Hacer otro pedido
        </Link>
        <Link href="/" className="text-muted underline-offset-4 hover:text-cream hover:underline">
          Volver al inicio
        </Link>
      </div>
    </section>
  );
}
