import type { Settings } from "./types";

/**
 * Versión vigente de la Política de Tratamiento de Datos Personales.
 * Cámbiala cuando cambie el texto de la política: cada autorización guarda la
 * versión que la persona aceptó.
 */
export const POLICY_VERSION = "2026-12-01";
export const POLICY_PATH = "/politica-de-datos";

/** Texto exacto de la casilla de autorización del boletín. */
export const NEWSLETTER_CONSENT_TEXT =
  "Acepto recibir noticias de PLAZA por correo y autorizo el tratamiento de mi correo según la Política de Tratamiento de Datos.";

/** Correo para consultas y reclamos sobre datos personales. */
export function privacyContact(s: Settings) {
  return s.privacyEmail || s.email;
}

/** Campos del responsable que faltan para que la política quede completa. */
export function missingLegalFields(s: Settings) {
  const missing: string[] = [];
  if (!s.legalName.trim()) missing.push("nombre del responsable");
  if (!s.legalId.trim()) missing.push("documento de identidad");
  if (!s.legalAddress.trim()) missing.push("dirección");
  if (!privacyContact(s).trim()) missing.push("correo de contacto");
  return missing;
}
