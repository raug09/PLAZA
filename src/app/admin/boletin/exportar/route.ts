import { isAdmin } from "@/lib/auth";
import { readDbRaw } from "@/lib/db";

/** Exporta los suscriptores con la prueba de autorización (solo para el panel). */
export async function GET() {
  if (!(await isAdmin())) return new Response("No autorizado", { status: 401 });
  const db = await readDbRaw();
  // Evita que una celda se interprete como fórmula al abrir el CSV en Excel.
  const cell = (v: string | undefined) => {
    const s = String(v ?? "");
    const safe = /^[=+\-@]/.test(s) ? `'${s}` : s;
    return `"${safe.replace(/"/g, '""')}"`;
  };
  const rows = [
    ["correo", "estado", "autorizo_fecha", "politica_version", "origen", "confirmo_fecha", "baja_fecha"],
    ...db.subscribers.map((s) => [
      s.email,
      s.status,
      s.consent.at,
      s.consent.policyVersion,
      s.consent.source,
      s.confirmedAt,
      s.unsubscribedAt,
    ]),
  ];
  const csv = "﻿" + rows.map((r) => r.map(cell).join(",")).join("\r\n");
  const date = new Date().toISOString().slice(0, 10);
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="plaza-suscriptores-${date}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
