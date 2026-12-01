import Link from "next/link";
import type { OrderStatus } from "@/lib/types";

export function PageHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: { href: string; label: string };
}) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-5xl leading-none">{title}</h1>
        {description && <p className="mt-2 text-sm text-muted">{description}</p>}
      </div>
      {action && (
        <Link href={action.href} className="btn-primary">
          {action.label}
        </Link>
      )}
    </header>
  );
}

export const STATUS_LABEL: Record<OrderStatus, string> = {
  nuevo: "Nuevo",
  confirmado: "Confirmado",
  "en-produccion": "En producción",
  enviado: "Enviado",
  entregado: "Entregado",
  cancelado: "Cancelado",
};

const STATUS_STYLE: Record<OrderStatus, string> = {
  nuevo: "bg-yellow text-ink",
  confirmado: "bg-cyan text-ink",
  "en-produccion": "bg-violet text-white",
  enviado: "bg-pink text-ink",
  entregado: "bg-cream text-ink",
  cancelado: "bg-line text-muted",
};

export function StatusPill({ status }: { status: OrderStatus }) {
  return (
    <span className={`inline-block rounded-full px-2.5 py-1 text-[11px] font-bold tracking-wider uppercase ${STATUS_STYLE[status]}`}>
      {STATUS_LABEL[status]}
    </span>
  );
}

export function EmptyState({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-3xl border border-dashed border-line p-12 text-center text-sm text-muted">{children}</div>
  );
}
