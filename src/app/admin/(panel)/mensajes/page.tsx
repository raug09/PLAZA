import type { Metadata } from "next";
import { Mail, MailOpen, Trash2 } from "lucide-react";
import { deleteMessage, deleteSubscriber, toggleMessageRead } from "@/app/admin/actions";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { EmptyState, PageHeader } from "@/components/admin/ui";
import { readDb } from "@/lib/db";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "Mensajes" };

export default async function MessagesAdmin() {
  const db = await readDb();
  return (
    <>
      <PageHeader title="Mensajes" description="Lo que llega desde el formulario de contacto." />
      {db.messages.length === 0 ? (
        <EmptyState>No hay mensajes todavía.</EmptyState>
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          {db.messages.map((m) => (
            <article key={m.id} className={`rounded-3xl border p-6 ${m.read ? "border-line bg-ink-2" : "border-pink/60 bg-pink/5"}`}>
              <header className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-bold">
                    {!m.read && <span className="mr-2 inline-block size-2 rounded-full bg-pink align-middle" aria-label="Sin leer" />}
                    {m.name}
                  </p>
                  <p className="text-xs text-muted">
                    {m.contact} · {formatDate(m.createdAt)}
                  </p>
                </div>
                <div className="flex gap-1">
                  <form action={toggleMessageRead.bind(null, m.id)}>
                    <button className="grid size-9 place-items-center rounded-full text-muted hover:text-cream" aria-label={m.read ? "Marcar como no leído" : "Marcar como leído"} title={m.read ? "Marcar como no leído" : "Marcar como leído"}>
                      {m.read ? <Mail className="size-4" /> : <MailOpen className="size-4" />}
                    </button>
                  </form>
                  <form action={deleteMessage.bind(null, m.id)}>
                    <ConfirmButton message="¿Eliminar este mensaje?" ariaLabel="Eliminar mensaje" className="grid size-9 place-items-center rounded-full text-muted hover:text-pink">
                      <Trash2 className="size-4" />
                    </ConfirmButton>
                  </form>
                </div>
              </header>
              <p className="mt-4 text-sm leading-relaxed whitespace-pre-line text-cream/85">{m.message}</p>
            </article>
          ))}
        </div>
      )}

      <section id="comunidad" className="mt-16 scroll-mt-24">
        <PageHeader title="Comunidad" description={`${db.subscribers.length} personas suscritas desde el pie de página.`} />
        {db.subscribers.length === 0 ? (
          <EmptyState>Aún no hay suscriptores.</EmptyState>
        ) : (
          <ul className="divide-y divide-line rounded-3xl border border-line bg-ink-2">
            {db.subscribers.map((s) => (
              <li key={s.email} className="flex items-center gap-4 px-5 py-3 text-sm">
                <span className="flex-1 truncate">{s.email}</span>
                <span className="text-xs text-muted">{formatDate(s.createdAt)}</span>
                <form action={deleteSubscriber.bind(null, s.email)}>
                  <ConfirmButton message={`¿Quitar a ${s.email}?`} ariaLabel={`Quitar ${s.email}`} className="grid size-8 place-items-center rounded-full text-muted hover:text-pink">
                    <Trash2 className="size-4" />
                  </ConfirmButton>
                </form>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
