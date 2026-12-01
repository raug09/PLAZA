import { formatPrice } from "./format";
import type { OrderItem } from "./types";

export function waLink(phone: string, text?: string) {
  const digits = phone.replace(/\D/g, "");
  return `https://wa.me/${digits}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}

export function buildOrderMessage(o: {
  code: string;
  items: OrderItem[];
  subtotal: number;
  customer: { name: string; phone: string; city: string; address: string; notes: string };
}) {
  const lines = [
    `¡Hola PLAZA! 🐊 Quiero hacer este pedido:`,
    ``,
    `*Pedido ${o.code}*`,
    ...o.items.map((i) => `• ${i.qty} × ${i.name} — ${formatPrice(i.price * i.qty)}`),
    ``,
    `*Subtotal:* ${formatPrice(o.subtotal)}`,
    `(El envío se confirma por este chat)`,
    ``,
    `*Mis datos*`,
    `Nombre: ${o.customer.name}`,
    `Teléfono: ${o.customer.phone}`,
    `Ciudad: ${o.customer.city}`,
    o.customer.address ? `Dirección: ${o.customer.address}` : "",
    o.customer.notes ? `Notas: ${o.customer.notes}` : "",
  ];
  return lines.filter((l, i, arr) => l !== "" || arr[i - 1] !== "").join("\n").trim();
}

/** Mensajes prellenados: un solo texto por intención en todo el sitio. */
export const WA_MESSAGES = {
  hello: "¡Hola PLAZA! 🐊",
  custom: "¡Hola PLAZA! 🐊 Quiero un personalizado: ",
  question: "¡Hola PLAZA! Tengo una pregunta.",
  product: (name: string) => `¡Hola PLAZA! Tengo una pregunta sobre "${name}".`,
} as const;
