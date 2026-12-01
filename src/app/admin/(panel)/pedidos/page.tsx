import type { Metadata } from "next";
import Link from "next/link";
import { MessageCircle, Trash2 } from "lucide-react";
import { deleteOrder } from "@/app/admin/actions";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { StatusSelect } from "@/components/admin/status-select";
import { EmptyState, PageHeader, STATUS_LABEL, StatusPill } from "@/components/admin/ui";
import { readDb } from "@/lib/db";
import { formatPrice } from "@/lib/format";
import { ORDER_STATUSES } from "@/lib/types";
import { waLink } from "@/lib/whatsapp";

export const metadata: Metadata = { title: "Pedidos" };

export default async function OrdersAdmin({ searchParams }: PageProps<"/admin/pedidos">) {
  const sp = await searchParams;
  const filter = typeof sp.estado === "string" ? sp.estado : "";
  const db = await readDb();
  const orders = db.orders.filter((o) => !filter || o.status === filter);

  return (
    <>
      <PageHeader
        title="Pedidos"
        description="Cada vez que alguien envía su carrito por WhatsApp queda registrado aquí. Al confirmar un pedido se descuenta el stock."
      />
      <div className="mb-6 flex flex-wrap gap-2">
        <Link href="/admin/pedidos" className={`rounded-full px-4 py-2 text-xs font-bold uppercase ${!filter ? "bg-cream text-ink" : "border border-line text-muted"}`}>
          Todos ({db.orders.length})
        </Link>
        {ORDER_STATUSES.map((s) => {
          const n = db.orders.filter((o) => o.status === s).length;
          return (
            <Link
              key={s}
              href={`/admin/pedidos?estado=${s}`}
              className={`rounded-full px-4 py-2 text-xs font-bold uppercase ${filter === s ? "bg-cream text-ink" : "border border-line text-muted"}`}
            >
              {STATUS_LABEL[s]} ({n})
            </Link>
          );
        })}
      </div>

      {orders.length === 0 ? (
        <EmptyState>No hay pedidos con este filtro.</EmptyState>
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          {orders.map((o) => (
            <article key={o.id} id={o.code} className="scroll-mt-24 rounded-3xl border border-line bg-ink-2 p-6 target:border-yellow">
              <header className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-sm text-muted">{o.code}</p>
                  <h2 className="text-xl font-bold">{o.customer.name}</h2>
                  <p className="text-xs text-muted">
                    {new Date(o.createdAt).toLocaleString("es-CO", { dateStyle: "medium", timeStyle: "short" })}
                  </p>
                </div>
                <StatusPill status={o.status} />
              </header>

              <ul className="my-5 space-y-1.5 rounded-2xl bg-ink-3 p-4 text-sm">
                {o.items.map((i) => (
                  <li key={i.productId} className="flex justify-between gap-4">
                    <span>
                      {i.qty} × {i.name}
                    </span>
                    <span className="text-muted">{formatPrice(i.qty * i.price)}</span>
                  </li>
                ))}
                <li className="flex justify-between border-t border-line pt-2 font-bold">
                  <span>Subtotal</span>
                  <span className="text-yellow">{formatPrice(o.subtotal)}</span>
                </li>
              </ul>

              <dl className="grid grid-cols-[6rem_1fr] gap-x-4 gap-y-1 text-sm">
                <dt className="text-muted">Celular</dt>
                <dd>{o.customer.phone}</dd>
                <dt className="text-muted">Ciudad</dt>
                <dd>{o.customer.city}</dd>
                {o.customer.address && (
                  <>
                    <dt className="text-muted">Dirección</dt>
                    <dd>{o.customer.address}</dd>
                  </>
                )}
                {o.customer.notes && (
                  <>
                    <dt className="text-muted">Notas</dt>
                    <dd className="whitespace-pre-line">{o.customer.notes}</dd>
                  </>
                )}
              </dl>

              <footer className="mt-5 flex flex-wrap items-center gap-2 border-t border-line pt-5">
                <StatusSelect key={o.status} id={o.id} status={o.status} />
                <a
                  href={waLink(
                    o.customer.phone.replace(/\D/g, "").length === 10 ? `57${o.customer.phone}` : o.customer.phone,
                    `¡Hola ${o.customer.name}! Te escribimos de PLAZA sobre tu pedido ${o.code} 🐊`,
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="btn border border-line px-4 py-2.5 hover:border-cream"
                >
                  <MessageCircle className="size-4" /> Escribir
                </a>
                <form action={deleteOrder.bind(null, o.id)} className="ml-auto">
                  <ConfirmButton
                    message={`¿Eliminar el pedido ${o.code}?`}
                    ariaLabel={`Eliminar pedido ${o.code}`}
                    className="grid size-10 place-items-center rounded-full text-muted hover:text-pink"
                  >
                    <Trash2 className="size-4" />
                  </ConfirmButton>
                </form>
              </footer>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
