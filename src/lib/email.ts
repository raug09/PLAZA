import "server-only";

/**
 * Envío de correos con Resend (https://resend.com).
 *
 * Variables de entorno:
 * - RESEND_API_KEY: clave de Resend con permiso de envío.
 * - EMAIL_FROM: remitente con un dominio verificado en Resend,
 *   ej. "PLAZA <hola@tudominio.com>".
 *
 * - EMAIL_TRANSPORT=console (opcional): no envía; muestra los correos en la consola.
 *
 * Sin RESEND_API_KEY, en desarrollo los correos se muestran en la consola del
 * servidor en lugar de enviarse; en producción el envío falla con un error claro.
 */

export interface OutgoingEmail {
  to: string;
  subject: string;
  html: string;
  text: string;
  headers?: Record<string, string>;
}

export type SendResult = { ok: true } | { ok: false; error: string };

const API = "https://api.resend.com";

export function emailMode(): "resend" | "console" | "off" {
  // EMAIL_TRANSPORT=console fuerza el modo de prueba (útil en un entorno de pruebas).
  if (process.env.EMAIL_TRANSPORT === "console") return "console";
  if (process.env.RESEND_API_KEY && process.env.EMAIL_FROM) return "resend";
  return process.env.NODE_ENV === "production" ? "off" : "console";
}

function from() {
  return process.env.EMAIL_FROM ?? "PLAZA <onboarding@resend.dev>";
}

function logToConsole(emails: OutgoingEmail[]) {
  for (const e of emails) {
    console.info(`\n[correo de prueba] Para: ${e.to}\nAsunto: ${e.subject}\n${e.text}\n`);
  }
}

async function post(path: string, body: unknown): Promise<SendResult> {
  try {
    const res = await fetch(`${API}${path}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });
    if (res.ok) return { ok: true };
    const detail = await res.text().catch(() => "");
    console.error("Resend error", res.status, detail);
    return { ok: false, error: `Resend respondió ${res.status}` };
  } catch (err) {
    console.error("Resend fetch failed", err);
    return { ok: false, error: "No se pudo conectar con el servicio de correo" };
  }
}

const NOT_CONFIGURED = "El envío de correos no está configurado (faltan RESEND_API_KEY y EMAIL_FROM).";

export async function sendEmail(email: OutgoingEmail): Promise<SendResult> {
  const mode = emailMode();
  if (mode === "off") return { ok: false, error: NOT_CONFIGURED };
  if (mode === "console") {
    logToConsole([email]);
    return { ok: true };
  }
  return post("/emails", { from: from(), ...email });
}

/** Envía en lotes de 100 (límite de Resend). Devuelve cuántos fallaron. */
export async function sendBatch(emails: OutgoingEmail[]): Promise<{ sent: number; failed: number; error?: string }> {
  const mode = emailMode();
  if (mode === "off") return { sent: 0, failed: emails.length, error: NOT_CONFIGURED };
  if (mode === "console") {
    logToConsole(emails);
    return { sent: emails.length, failed: 0 };
  }
  let sent = 0;
  let failed = 0;
  let error: string | undefined;
  for (let i = 0; i < emails.length; i += 100) {
    const chunk = emails.slice(i, i + 100);
    const res = await post(
      "/emails/batch",
      chunk.map((e) => ({ from: from(), ...e })),
    );
    if (res.ok) sent += chunk.length;
    else {
      failed += chunk.length;
      error = res.error;
    }
  }
  return { sent, failed, error };
}
