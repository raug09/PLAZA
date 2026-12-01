"use server";

import { revalidatePath } from "next/cache";
import { newId, updateDb } from "@/lib/db";
import { buildOrderMessage, waLink } from "@/lib/whatsapp";
import type { Order, OrderItem } from "@/lib/types";

const clean = (v: unknown, max = 300) => String(v ?? "").trim().slice(0, max);

export type PlaceOrderResult =
  | { ok: true; code: string; url: string }
  | { ok: false; error: string };

export async function placeOrder(input: {
  items: { productId: string; qty: number }[];
  customer: { name: string; phone: string; city: string; address: string; notes: string };
}): Promise<PlaceOrderResult> {
  const customer = {
    name: clean(input.customer?.name, 80),
    phone: clean(input.customer?.phone, 30),
    city: clean(input.customer?.city, 80),
    address: clean(input.customer?.address, 160),
    notes: clean(input.customer?.notes, 500),
  };
  if (!customer.name || !customer.phone || !customer.city) {
    return { ok: false, error: "Completa tu nombre, teléfono y ciudad." };
  }
  if (!Array.isArray(input.items) || input.items.length === 0) {
    return { ok: false, error: "Tu carrito está vacío." };
  }

  try {
    const result = await updateDb((db) => {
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
    return {
      ok: true,
      code: result.order.code,
      url: waLink(result.phone, buildOrderMessage(result.order)),
    };
  } catch (err) {
    if (err instanceof Error && err.message === "EMPTY") {
      return { ok: false, error: "Los productos de tu carrito ya no están disponibles." };
    }
    console.error(err);
    return { ok: false, error: "No pudimos registrar el pedido. Intenta de nuevo." };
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
