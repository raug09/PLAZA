/**
 * Validación del formulario de pedido. Se usa igual en el navegador (mensajes
 * inmediatos) y en el servidor (nunca se confía solo en el navegador).
 */

export type CustomerInput = {
  name: string;
  phone: string;
  city: string;
  address: string;
  notes: string;
};

export type CustomerField = "name" | "phone" | "city";
export type FieldErrors = Partial<Record<CustomerField, string>>;

export const LIMITS = { name: 80, phone: 30, city: 80, address: 160, notes: 500 } as const;

const HAS_LETTER = /\p{L}/u;

/**
 * Normaliza un celular colombiano a 10 dígitos (3XXXXXXXXX).
 * Acepta espacios, guiones, paréntesis y el indicativo +57 / 57.
 * Devuelve null si no es un celular colombiano válido.
 */
export function normalizeColombianMobile(raw: string): string | null {
  let digits = raw.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("57")) digits = digits.slice(2);
  return /^3\d{9}$/.test(digits) ? digits : null;
}

/** 3001234567 → "300 123 4567" */
export function formatMobile(digits: string) {
  return `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`;
}

export function cleanCustomer(input: Partial<CustomerInput>): CustomerInput {
  const c = (v: unknown, max: number) =>
    String(v ?? "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, max);
  return {
    name: c(input.name, LIMITS.name),
    phone: c(input.phone, LIMITS.phone),
    city: c(input.city, LIMITS.city),
    address: c(input.address, LIMITS.address),
    // las notas conservan saltos de línea
    notes: String(input.notes ?? "").trim().slice(0, LIMITS.notes),
  };
}

export function validateCustomer(c: CustomerInput): FieldErrors {
  const errors: FieldErrors = {};
  if (!c.name) errors.name = "Escribe tu nombre.";
  else if (c.name.length < 2 || !HAS_LETTER.test(c.name)) errors.name = "Escribe tu nombre completo.";

  if (!c.phone) errors.phone = "Escribe tu celular para poder confirmarte el pedido.";
  else if (!normalizeColombianMobile(c.phone))
    errors.phone = "Revisa el número: debe ser un celular colombiano de 10 dígitos que empiece por 3.";

  if (!c.city) errors.city = "Escribe la ciudad o municipio de entrega.";
  else if (c.city.length < 3 || !HAS_LETTER.test(c.city)) errors.city = "Escribe el nombre de la ciudad o municipio.";

  return errors;
}
