import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle, Download, Trash2 } from "lucide-react";
import { deleteCampaign, deleteSubscriber } from "@/app/admin/actions";
import { CampaignForm } from "@/components/admin/campaign-form";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { EmptyState, PageHeader } from "@/components/admin/ui";
import { readDb } from "@/lib/db";
import { emailMode } from "@/lib/email";
import { formatDate } from "@/lib/format";
import { missingLegalFields } from "@/lib/legal";
import type { SubscriberStatus } from "@/lib/types";

export const metadata: Metadata = { title: "Boletín" };

const STATUS: Record<SubscriberStatus, { label: string; cls: string }> = {
  confirmado: { label: "Confirmado", cls: "bg-cyan text-ink" },
  pendiente: { label: "Por confirmar", cls: "bg-yellow text-ink" },
  baja: { label: "De baja", cls: "bg-line text-muted" },
};

export default async function NewsletterAdmin({ searchParams }: PageProps<"/admin/boletin">) {
  const sp = await searchParams;
  const db = await readDb();
  const editingId = typeof sp.boletin === "string" ? sp.boletin : undefined;
  const editing = db.campaigns.find((c) => c.id === editingId);
  const confirmed = db.subscribers.filter((s) => s.status === "confirmado").length;
  const pending = db.subscribers.filter((s) => s.status === "pendiente").length;
  const unsubscribed = db.subscribers.filter((s) => s.status === "baja").length;
  const mode = emailMode();
  const legalMissing = missingLegalFields(db.settings);

  return (
    <>
      <PageHeader
        title="Boletín"
        description="Suscripciones con doble confirmación y envío de noticias a quienes autorizaron recibirlas."
      />

      {(mode !== "resend" || legalMissing.length > 0) && (
        <div className="mb-6 space-y-2">
          {mode !== "resend" && (
            <p className="flex items-start gap-3 rounded-2xl bg-yellow/10 p-4 text-sm text-yellow">
              <AlertTriangle className="size-5 shrink-0" />
              {mode === "console"
                ? "Modo prueba: los correos se muestran en la consola del servidor y no se envían. Configura RESEND_API_KEY y EMAIL_FROM para enviar de verdad."
                : "El envío de correos no está configurado: nadie puede confirmar su suscripción. Configura RESEND_API_KEY y EMAIL_FROM en el servidor."}
            </p>
          )}
          {legalMissing.length > 0 && (
            <p className="flex items-start gap-3 rounded-2xl bg-yellow/10 p-4 text-sm text-yellow">
              <AlertTriangle className="size-5 shrink-0" />
              <span>
                A la política de datos le falta: {legalMissing.join(", ")}.{" "}
                <Link href="/admin/ajustes#legal" className="underline">
                  Complétalo en Ajustes
                </Link>
                .
              </span>
            </p>
          )}
        </div>
      )}

      <div className="mb-8 grid grid-cols-3 gap-4">
        {[
          { n: confirmed, label: "confirmados", cls: "bg-cyan text-ink" },
          { n: pending, label: "por confirmar", cls: "bg-ink-2 border border-line" },
          { n: unsubscribed, label: "de baja", cls: "bg-ink-2 border border-line" },
        ].map((s) => (
          <div key={s.label} className={`rounded-3xl p-5 ${s.cls}`}>
            <p className="font-display text-4xl leading-none md:text-5xl">{s.n}</p>
            <p className="mt-1 text-xs opacity-80">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <section>
          <h2 className="mb-4 font-display text-3xl">{editing ? (editing.status === "enviado" ? "Boletín enviado" : "Editar borrador") : "Nuevo boletín"}</h2>
          <CampaignForm
            key={editing?.id ?? "nuevo"}
            campaign={editing}
            confirmedCount={confirmed}
            defaultTestEmail={db.settings.privacyEmail || db.settings.email}
            canSend={mode !== "off"}
          />
          {editing?.status === "borrador" && (
            <form action={deleteCampaign.bind(null, editing.id)} className="mt-3">
              <ConfirmButton message="¿Eliminar este borrador?" className="text-xs text-muted hover:text-pink">
                Eliminar borrador
              </ConfirmButton>
            </form>
          )}
        </section>

        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-3xl">Historial</h2>
            {editing && (
              <Link href="/admin/boletin" className="text-xs font-semibold text-cyan hover:underline">
                + Nuevo boletín
              </Link>
            )}
          </div>
          {db.campaigns.length === 0 ? (
            <EmptyState>Aún no has escrito boletines.</EmptyState>
          ) : (
            <ul className="divide-y divide-line rounded-3xl border border-line bg-ink-2">
              {db.campaigns.map((c) => (
                <li key={c.id}>
                  <Link href={`/admin/boletin?boletin=${c.id}`} className="flex items-center gap-3 p-4 hover:text-yellow">
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold">{c.subject}</span>
                      <span className="text-xs text-muted">
                        {c.status === "enviado"
                          ? `Enviado ${formatDate(c.sentAt!)} · ${c.recipients} personas${c.failed ? ` · ${c.failed} fallidos` : ""}`
                          : `Borrador · ${formatDate(c.updatedAt)}`}
                      </span>
                    </span>
                    <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold uppercase ${c.status === "enviado" ? "bg-cyan text-ink" : "bg-line text-muted"}`}>
                      {c.status}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="mt-12">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-3xl">Suscriptores</h2>
            <p className="text-sm text-muted">
              La fecha y la versión de la política son la prueba de la autorización de cada persona.
            </p>
          </div>
          {db.subscribers.length > 0 && (
            <a href="/admin/boletin/exportar" className="btn-ghost">
              <Download className="size-4" /> Exportar CSV
            </a>
          )}
        </div>
        {db.subscribers.length === 0 ? (
          <EmptyState>Todavía nadie se ha suscrito. El formulario está en el pie de página del sitio.</EmptyState>
        ) : (
          <div className="overflow-x-auto rounded-3xl border border-line bg-ink-2">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="text-xs text-muted uppercase">
                <tr className="border-b border-line">
                  <th className="px-5 py-3 font-semibold">Correo</th>
                  <th className="px-5 py-3 font-semibold">Estado</th>
                  <th className="px-5 py-3 font-semibold">Autorizó</th>
                  <th className="px-5 py-3 font-semibold">Confirmó / baja</th>
                  <th className="px-5 py-3"><span className="sr-only">Acciones</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {db.subscribers.map((s) => (
                  <tr key={s.id}>
                    <td className="max-w-64 truncate px-5 py-3">{s.email}</td>
                    <td className="px-5 py-3">
                      <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold uppercase ${STATUS[s.status].cls}`}>
                        {STATUS[s.status].label}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-xs text-muted">
                      {formatDate(s.consent.at)}
                      <br />
                      política v{s.consent.policyVersion}
                    </td>
                    <td className="px-5 py-3 text-xs text-muted">
                      {s.status === "baja" && s.unsubscribedAt
                        ? `Baja ${formatDate(s.unsubscribedAt)}`
                        : s.confirmedAt
                          ? formatDate(s.confirmedAt)
                          : "—"}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <form action={deleteSubscriber.bind(null, s.id)}>
                        <ConfirmButton
                          message={`¿Eliminar todos los datos de ${s.email}? Úsalo cuando la persona pida la supresión de sus datos.`}
                          ariaLabel={`Eliminar ${s.email}`}
                          className="grid size-8 place-items-center rounded-full text-muted hover:text-pink"
                        >
                          <Trash2 className="size-4" />
                        </ConfirmButton>
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
