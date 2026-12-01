"use server";

import { revalidatePath } from "next/cache";
import { newId, updateDb } from "@/lib/db";
import { buildOrderMessage, waLink } from "@/lib/whatsapp";
import {
  cleanCustomer,
  formatMobile,
  normalizeColombianMobile,
  validateCustomer,
  type CustomerInput,
  type FieldErrors,
} from "@/lib/checkout-validation";
import type { Order, OrderItem } from "@/lib/types";

const clean = (v: unknown, max = 300) => String(v ?? "").trim().slice(0, max);

export type PlaceOrderResult =
  | { ok: true; code: string; url: string; items: OrderItem[]; subtotal: number; createdAt: string }
  | { ok: false; error: string; fields?: FieldErrors };

const REQUEST_ID_RE = /^[a-zA-Z0-9-]{8,64}$/;

export async function placeOrder(input: {
  /** Identificador del intento de compra: evita pedidos duplicados por doble envío. */
  requestId: string;
  items: { productId: string; qty: number }[];
  customer: CustomerInput;
}): Promise<PlaceOrderResult> {
  const customer = cleanCustomer(input.customer ?? {});
  const fields = validateCustomer(customer);
  if (Object.keys(fields).length > 0) {
    return { ok: false, error: "Revisa los datos marcados.", fields };
  }
  customer.phone = formatMobile(normalizeColombianMobile(customer.phone)!);

  if (!Array.isArray(input.items) || input.items.length === 0) {
    return { ok: false, error: "Tu carrito está vacío." };
  }
  const requestId = REQUEST_ID_RE.test(String(input.requestId)) ? String(input.requestId) : undefined;

  try {
    const result = await updateDb((db) => {
      // Mismo intento enviado dos veces (doble clic, reintento): devolver el pedido ya creado.
      const previous = requestId ? db.orders.find((o) => o.requestId === requestId) : undefined;
      if (previous) return { order: previous, phone: db.settings.whatsapp };

      const items: OrderItem[] = [];
      for (const it of input.items.slice(0, 50)) {
        const product = db.products.find((p) => p.id === it.productId && p.published);
        if (!product) continue;
        const qty = Math.max(1, Math.min(99, Math.floor(Number(it.qty) || 1)));
        // Precios siempre desde el servidor, nunca desde el navegador.
        items.push({ productId: product.id, name: product.name, price: product.price, qty });
      }
      if (items.length === 0) throw new Error("EMPTY");

      db.orderSeq += 1;
      const order: Order = {
        id: newId("ord"),
        code: `PLZ-${String(db.orderSeq).padStart(4, "0")}`,
        requestId,
        items,
        subtotal: items.reduce((n, i) => n + i.price * i.qty, 0),
        customer,
        status: "nuevo",
        createdAt: new Date().toISOString(),
      };
      db.orders.unshift(order);
      return { order, phone: db.settings.whatsapp };
    });

    revalidatePath("/admin", "layout");
    const { order } = result;
    return {
      ok: true,
      code: order.code,
      url: waLink(result.phone, buildOrderMessage(order)),
      items: order.items,
      subtotal: order.subtotal,
      createdAt: order.createdAt,
    };
  } catch (err) {
    if (err instanceof Error && err.message === "EMPTY") {
      return { ok: false, error: "Los productos de tu carrito ya no están disponibles. Vuelve a la tienda y agrégalos de nuevo." };
    }
    console.error(err);
    return { ok: false, error: "No pudimos registrar el pedido. Tus datos siguen aquí: intenta de nuevo en un momento." };
  }
}

export type FormState = { ok: boolean; message: string } | null;

export async function subscribe(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = clean(formData.get("email"), 120).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, message: "Escribe un correo válido." };
  }
  await updateDb((db) => {
    if (!db.subscribers.some((s) => s.email === email)) {
      db.subscribers.unshift({ email, createdAt: new Date().toISOString() });
    }
  });
  revalidatePath("/admin", "layout");
  return { ok: true, message: "¡Listo! Ya eres parte de la comunidad PLAZA 🐊" };
}

export async function sendContact(_prev: FormState, formData: FormData): Promise<FormState> {
  const name = clean(formData.get("name"), 80);
  const contact = clean(formData.get("contact"), 120);
  const message = clean(formData.get("message"), 2000);
  if (!name || !contact || message.length < 5) {
    return { ok: false, message: "Completa tu nombre, un medio de contacto y tu mensaje." };
  }
  await updateDb((db) => {
    db.messages.unshift({
      id: newId("msg"),
      name,
      contact,
      message,
      read: false,
      createdAt: new Date().toISOString(),
    });
  });
  revalidatePath("/admin", "layout");
  return { ok: true, message: "¡Gracias! Recibimos tu mensaje y te responderemos pronto." };
}
