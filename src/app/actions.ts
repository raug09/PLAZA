"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { newId, updateDb } from "@/lib/db";
import { sendEmail } from "@/lib/email";
import { POLICY_VERSION } from "@/lib/legal";
import { confirmationEmail, fromB64, siteUrl, verifyToken } from "@/lib/newsletter";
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

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const RESEND_COOLDOWN_MS = 10 * 60 * 1000;

// Límite simple por IP contra abuso del formulario (máx. 5 intentos cada 10 min).
const attempts: Map<string, number[]> = ((globalThis as { __plazaSubAttempts?: Map<string, number[]> }).__plazaSubAttempts ??= new Map());
function rateLimited(ip: string) {
  const now = Date.now();
  const recent = (attempts.get(ip) ?? []).filter((t) => now - t < 10 * 60 * 1000);
  recent.push(now);
  attempts.set(ip, recent);
  return recent.length > 5;
}

export async function subscribe(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = clean(formData.get("email"), 120).toLowerCase();
  if (!EMAIL_RE.test(email)) {
    return { ok: false, message: "Escribe un correo válido." };
  }
  if (formData.get("consent") !== "on") {
    return { ok: false, message: "Para suscribirte, marca la casilla de autorización." };
  }
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "local";
  if (rateLimited(ip)) {
    return { ok: false, message: "Hiciste varios intentos seguidos. Espera unos minutos e inténtalo de nuevo." };
  }

  const now = new Date().toISOString();
  const consent = { at: now, policyVersion: POLICY_VERSION, source: "pie de página" };
  const { shouldSend, settings } = await updateDb((db) => {
    const existing = db.subscribers.find((s) => s.email === email);
    if (existing?.status === "confirmado") return { shouldSend: false, settings: db.settings };
    const recentlySent =
      existing?.status === "pendiente" &&
      existing.confirmationSentAt &&
      Date.now() - Date.parse(existing.confirmationSentAt) < RESEND_COOLDOWN_MS;
    if (existing) {
      existing.status = "pendiente";
      existing.consent = consent;
      existing.unsubscribedAt = undefined;
      if (!recentlySent) existing.confirmationSentAt = now;
    } else {
      db.subscribers.unshift({ id: newId("sub"), email, status: "pendiente", consent, confirmationSentAt: now, createdAt: now });
    }
    return { shouldSend: !recentlySent, settings: db.settings };
  });

  if (shouldSend) {
    const res = await sendEmail(confirmationEmail(settings, await siteUrl(), email));
    if (!res.ok) {
      await updateDb((db) => {
        const sub = db.subscribers.find((s) => s.email === email);
        if (sub) sub.confirmationSentAt = undefined;
      });
      return { ok: false, message: "No pudimos enviarte el correo de confirmación. Intenta de nuevo más tarde." };
    }
  }
  revalidatePath("/admin", "layout");
  // Mismo mensaje en todos los casos: no revela si el correo ya estaba suscrito.
  return {
    ok: true,
    message: "¡Casi listo! Te enviamos un correo para confirmar tu suscripción. Revisa también la carpeta de spam.",
  };
}

/* ------------------------------ Boletín: confirmar y dar de baja ------------------------------ */

export async function confirmSubscription(emailB64: string, token: string): Promise<FormState> {
  let email = "";
  try {
    email = fromB64(emailB64).toLowerCase();
  } catch {
    /* enlace dañado */
  }
  if (!email || !verifyToken("confirmar", email, token)) {
    return { ok: false, message: "Este enlace no es válido. Vuelve a suscribirte desde el sitio." };
  }
  const result = await updateDb((db) => {
    const sub = db.subscribers.find((s) => s.email === email);
    if (!sub) return "missing";
    if (sub.status === "baja") return "unsubscribed";
    if (sub.status !== "confirmado") {
      sub.status = "confirmado";
      sub.confirmedAt = new Date().toISOString();
    }
    return "ok";
  });
  revalidatePath("/admin", "layout");
  if (result === "missing") return { ok: false, message: "No encontramos esta suscripción. Vuelve a suscribirte desde el sitio." };
  if (result === "unsubscribed")
    return { ok: false, message: "Este correo se dio de baja. Si quieres volver, suscríbete de nuevo desde el sitio." };
  return { ok: true, message: "¡Suscripción confirmada! Te escribiremos con lanzamientos, piezas únicas y talleres." };
}

/** Da de baja un correo con un enlace firmado. Lo usan la página de baja y el botón de un clic. */
export async function unsubscribeByToken(emailB64: string, token: string): Promise<FormState> {
  let email = "";
  try {
    email = fromB64(emailB64).toLowerCase();
  } catch {
    /* enlace dañado */
  }
  if (!email || !verifyToken("baja", email, token)) {
    return { ok: false, message: "Este enlace no es válido. Escríbenos y te damos de baja manualmente." };
  }
  await updateDb((db) => {
    const sub = db.subscribers.find((s) => s.email === email);
    if (sub && sub.status !== "baja") {
      sub.status = "baja";
      sub.unsubscribedAt = new Date().toISOString();
    }
  });
  revalidatePath("/admin", "layout");
  return { ok: true, message: "Listo: no te enviaremos más correos del boletín." };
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
