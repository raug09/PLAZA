import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { headers } from "next/headers";
import { POLICY_PATH, privacyContact } from "./legal";
import type { Settings } from "./types";

/* ---------------------------- Enlaces firmados ---------------------------- */

type Purpose = "confirmar" | "baja";

function secret() {
  const s = process.env.NEWSLETTER_SECRET ?? process.env.SESSION_SECRET;
  if (s) return s;
  if (process.env.NODE_ENV === "production") {
    throw new Error("Falta NEWSLETTER_SECRET (o SESSION_SECRET) para firmar los enlaces del boletín.");
  }
  return "plaza-dev-newsletter";
}

const b64 = (s: string) => Buffer.from(s, "utf8").toString("base64url");
export const fromB64 = (s: string) => Buffer.from(s, "base64url").toString("utf8");

export function signToken(purpose: Purpose, email: string) {
  return createHmac("sha256", secret()).update(`${purpose}:${email}`).digest("base64url").slice(0, 32);
}

export function verifyToken(purpose: Purpose, email: string, token: string) {
  const expected = Buffer.from(signToken(purpose, email));
  const given = Buffer.from(String(token));
  return expected.length === given.length && timingSafeEqual(expected, given);
}

/** URL pública del sitio (de NEXT_PUBLIC_SITE_URL o de la petición actual). */
export async function siteUrl() {
  const env = process.env.NEXT_PUBLIC_SITE_URL;
  if (env) return env.replace(/\/$/, "");
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

export function newsletterLinks(base: string, email: string) {
  const e = b64(email);
  return {
    confirm: `${base}/boletin/confirmar?e=${e}&t=${signToken("confirmar", email)}`,
    unsubscribePage: `${base}/boletin/baja?e=${e}&t=${signToken("baja", email)}`,
    /** Baja en un clic (RFC 8058) para Gmail, Outlook, etc. */
    unsubscribeOneClick: `${base}/api/boletin/baja?e=${e}&t=${signToken("baja", email)}`,
  };
}

/* ------------------------------ Plantillas ------------------------------- */

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function paragraphs(body: string) {
  return body
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

/** Pie legal: quién envía, por qué lo recibes y cómo darte de baja. */
function footer(settings: Settings, base: string, unsubscribeUrl: string | null) {
  const who = settings.legalName ? `${settings.legalName} · PLAZA` : "PLAZA";
  const html = `
    <p style="margin:0 0 8px">${esc(who)} · ${esc(settings.location)}, Colombia · ${esc(privacyContact(settings))}</p>
    <p style="margin:0 0 8px">${
      unsubscribeUrl
        ? "Recibes este correo porque te suscribiste al boletín de PLAZA y lo confirmaste."
        : "Recibes este correo porque alguien escribió esta dirección en el formulario de suscripción de PLAZA. Si no fuiste tú, ignóralo: no te enviaremos nada más."
    }</p>
    <p style="margin:0">${
      unsubscribeUrl ? `<a href="${esc(unsubscribeUrl)}" style="color:#7b46f8">Darme de baja</a> · ` : ""
    }<a href="${esc(base + POLICY_PATH)}" style="color:#7b46f8">Política de tratamiento de datos</a></p>`;
  const text = [
    `${who} · ${settings.location}, Colombia · ${privacyContact(settings)}`,
    unsubscribeUrl
      ? "Recibes este correo porque te suscribiste al boletín de PLAZA y lo confirmaste."
      : "Si no fuiste tú quien se suscribió, ignora este correo: no te enviaremos nada más.",
    unsubscribeUrl ? `Darme de baja: ${unsubscribeUrl}` : "",
    `Política de tratamiento de datos: ${base}${POLICY_PATH}`,
  ]
    .filter(Boolean)
    .join("\n");
  return { html, text };
}

function layout(base: string, preheader: string, content: string, foot: string) {
  return `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"></head>
<body style="margin:0;background:#f3e8d8;font-family:Montserrat,Arial,Helvetica,sans-serif;color:#0c0a12">
<span style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(preheader)}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f3e8d8;padding:24px 12px">
<tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px">
<tr><td style="background:#0c0a12;border-radius:24px 24px 0 0;padding:28px;text-align:center">
<img src="${esc(base)}/brand/logo-full.png" width="160" alt="PLAZA · Esencia artesanal" style="display:inline-block;width:160px;height:auto;border:0">
</td></tr>
<tr><td style="background:#ffffff;padding:32px 28px;font-size:16px;line-height:1.6">${content}</td></tr>
<tr><td style="background:#ffffff;border-top:1px solid #e9dfcf;border-radius:0 0 24px 24px;padding:20px 28px;font-size:12px;line-height:1.5;color:#5b5670">${foot}</td></tr>
</table></td></tr></table></body></html>`;
}

function button(href: string, label: string) {
  return `<p style="margin:28px 0"><a href="${esc(href)}" style="display:inline-block;background:#ffee03;color:#0c0a12;text-decoration:none;font-weight:700;font-size:14px;letter-spacing:.08em;text-transform:uppercase;padding:14px 28px;border-radius:999px">${esc(label)}</a></p>`;
}

export function confirmationEmail(settings: Settings, base: string, email: string) {
  const links = newsletterLinks(base, email);
  const foot = footer(settings, base, null);
  const content = `
    <h1 style="margin:0 0 16px;font-size:26px;line-height:1.2">Confirma tu suscripción</h1>
    <p style="margin:0 0 12px">¡Hola! Recibimos una solicitud para suscribir <strong>${esc(email)}</strong> al boletín de PLAZA: lanzamientos, piezas únicas y talleres.</p>
    <p style="margin:0">Para empezar a recibirlo, confirma con el botón. Si no fuiste tú, ignora este correo.</p>
    ${button(links.confirm, "Confirmar suscripción")}
    <p style="margin:0;font-size:13px;color:#5b5670">¿El botón no funciona? Copia este enlace en tu navegador:<br><a href="${esc(links.confirm)}" style="color:#7b46f8;word-break:break-all">${esc(links.confirm)}</a></p>`;
  return {
    to: email,
    subject: "Confirma tu suscripción a PLAZA",
    html: layout(base, "Un clic para recibir las novedades de PLAZA.", content, foot.html),
    text: `Confirma tu suscripción a PLAZA\n\nRecibimos una solicitud para suscribir ${email} al boletín de PLAZA.\nPara confirmar, abre este enlace: ${links.confirm}\nSi no fuiste tú, ignora este correo.\n\n${foot.text}`,
  };
}

export function campaignEmail(
  settings: Settings,
  base: string,
  email: string,
  campaign: { subject: string; preheader: string; body: string },
) {
  const links = newsletterLinks(base, email);
  const foot = footer(settings, base, links.unsubscribePage);
  const paras = paragraphs(campaign.body);
  const content =
    `<h1 style="margin:0 0 16px;font-size:26px;line-height:1.2">${esc(campaign.subject)}</h1>` +
    paras.map((p) => `<p style="margin:0 0 14px">${esc(p).replace(/\n/g, "<br>")}</p>`).join("") +
    button(`${base}/tienda`, "Ver la tienda");
  return {
    to: email,
    subject: campaign.subject,
    html: layout(base, campaign.preheader || paras[0]?.slice(0, 120) || "", content, foot.html),
    text: `${campaign.subject}\n\n${paras.join("\n\n")}\n\nVer la tienda: ${base}/tienda\n\n${foot.text}`,
    headers: {
      "List-Unsubscribe": `<${links.unsubscribeOneClick}>, <mailto:${privacyContact(settings)}?subject=Baja%20bolet%C3%ADn>`,
      "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
    },
  };
}
