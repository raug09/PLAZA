import Image from "next/image";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  Inbox,
  Package,
  Plus,
  Receipt,
  TrendingUp,
  Users,
} from "lucide-react";
import { StatusPill } from "@/components/admin/ui";
import { readDb } from "@/lib/db";
import { missingLegalFields } from "@/lib/legal";
import { accentBg, formatDate, formatPrice } from "@/lib/format";

export default async function Dashboard() {
  const db = await readDb();
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

  const active = db.orders.filter((o) => o.status !== "cancelado");
  const confirmed = active.filter((o) => o.status !== "nuevo");
  const monthOrders = active.filter((o) => o.createdAt >= monthStart);
  const monthSales = confirmed
    .filter((o) => o.createdAt >= monthStart)
    .reduce((n, o) => n + o.subtotal, 0);
  const newOrders = db.orders.filter((o) => o.status === "nuevo");
  const unread = db.messages.filter((m) => !m.read);
  const published = db.products.filter((p) => p.published);
  const lowStock = db.products
    .filter((p) => p.stock !== null && p.stock <= 2)
    .sort((a, b) => (a.stock ?? 0) - (b.stock ?? 0));

  const soldByProduct = new Map<string, number>();
  for (const o of confirmed)
    for (const i of o.items) soldByProduct.set(i.productId, (soldByProduct.get(i.productId) ?? 0) + i.qty);
  const byCategory = [...db.categories]
    .sort((a, b) => a.order - b.order)
    .map((c) => {
      const items = db.products.filter((p) => p.categoryId === c.id);
      return {
        ...c,
        products: items.length,
        sold: items.reduce((n, p) => n + (soldByProduct.get(p.id) ?? 0), 0),
      };
    });

  const confirmedSubs = db.subscribers.filter((s) => s.status === "confirmado").length;
  const pendingSubs = db.subscribers.filter((s) => s.status === "pendiente").length;
  const legalMissing = missingLegalFields(db.settings);

  const greeting = now.getHours() < 12 ? "Buenos días" : now.getHours() < 19 ? "Buenas tardes" : "Buenas noches";

  return (
    <div className="grid auto-rows-[minmax(9.5rem,auto)] grid-cols-2 gap-4 xl:grid-cols-4">
      {/* Bienvenida */}
      <section className="grain relative col-span-2 row-span-2 flex flex-col justify-between overflow-hidden rounded-3xl bg-violet p-6 md:p-8">
        <Image
          src="/brand/croc.png"
          alt=""
          width={400}
          height={237}
          className="absolute -right-8 -bottom-6 w-64 -rotate-12 opacity-30 brightness-0"
        />
        <div className="relative">
          <p className="text-xs font-bold tracking-[0.2em] text-white/70 uppercase">
            {now.toLocaleDateString("es-CO", { weekday: "long", day: "numeric", month: "long" })}
          </p>
          <h1 className="mt-3 font-display text-5xl leading-none md:text-6xl">{greeting}</h1>
          <p className="mt-4 max-w-sm text-sm text-white/85">
            Este mes llevas <strong>{monthOrders.length} pedidos</strong>
            {newOrders.length > 0 && (
              <>
                {" "}y tienes <strong className="text-yellow">{newOrders.length} por confirmar</strong>
              </>
            )}
            .
          </p>
        </div>
        <div className="relative mt-6 flex flex-wrap gap-2">
          <Link href="/admin/productos/nuevo" className="btn bg-yellow px-4 py-2.5 text-ink">
            <Plus className="size-4" /> Producto
          </Link>
          <Link href="/admin/blog/nuevo" className="btn bg-ink/30 px-4 py-2.5 text-white hover:bg-ink/50">
            <Plus className="size-4" /> Entrada de blog
          </Link>
          <Link href="/" target="_blank" className="btn bg-ink/30 px-4 py-2.5 text-white hover:bg-ink/50">
            Ver tienda <ArrowUpRight className="size-4" />
          </Link>
        </div>
      </section>

      <Stat
        href="/admin/pedidos"
        tone="bg-yellow text-ink"
        icon={<Receipt className="size-5" />}
        label="Por confirmar"
        value={newOrders.length}
        foot="pedidos nuevos"
      />
      <Stat
        tone="bg-cyan text-ink"
        icon={<TrendingUp className="size-5" />}
        label="Ventas del mes"
        value={formatPrice(monthSales)}
        foot="pedidos confirmados"
      />
      <Stat
        href="/admin/productos"
        tone="bg-ink-2 border border-line"
        icon={<Package className="size-5 text-violet" />}
        label="Publicados"
        value={`${published.length}/${db.products.length}`}
        foot={`${db.products.filter((p) => p.featured).length} destacados`}
      />
      <Stat
        href="/admin/mensajes"
        tone="bg-pink text-ink"
        icon={<Inbox className="size-5" />}
        label="Mensajes"
        value={unread.length}
        foot="sin leer"
      />

      {/* Últimos pedidos */}
      <section className="col-span-2 row-span-2 flex flex-col rounded-3xl border border-line bg-ink-2 p-6">
        <TileHead title="Últimos pedidos" href="/admin/pedidos" />
        {db.orders.length === 0 ? (
          <p className="m-auto max-w-xs text-center text-sm text-muted">
            Aún no hay pedidos. Cuando alguien envíe su carrito por WhatsApp aparecerá aquí.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-line">
            {db.orders.slice(0, 5).map((o) => (
              <li key={o.id}>
                <Link href={`/admin/pedidos#${o.code}`} className="flex items-center gap-3 py-3 hover:text-yellow">
                  <span className="w-20 shrink-0 font-mono text-xs text-muted">{o.code}</span>
                  <span className="min-w-0 flex-1 truncate text-sm font-semibold">{o.customer.name}</span>
                  <span className="hidden text-sm sm:block">{formatPrice(o.subtotal)}</span>
                  <StatusPill status={o.status} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Stock bajo */}
      <section className="col-span-2 row-span-2 flex flex-col rounded-3xl border border-line bg-ink-2 p-6 md:col-span-1">
        <TileHead title="Stock bajo" icon={<AlertTriangle className="size-4 text-yellow" />} />
        {lowStock.length === 0 ? (
          <p className="m-auto text-center text-sm text-muted">Todo en orden ✨</p>
        ) : (
          <ul className="mt-4 space-y-2">
            {lowStock.slice(0, 6).map((p) => (
              <li key={p.id}>
                <Link
                  href={`/admin/productos/${p.id}`}
                  className="flex items-center justify-between gap-2 rounded-2xl bg-ink-3 px-3 py-2 text-sm hover:text-yellow"
                >
                  <span className="truncate">{p.name}</span>
                  <span className={`shrink-0 text-xs font-bold ${p.stock === 0 ? "text-pink" : "text-yellow"}`}>
                    {p.stock === 0 ? "Agotado" : `${p.stock} und`}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Por técnica */}
      <section className="col-span-2 row-span-2 flex flex-col rounded-3xl border border-line bg-ink-2 p-6 md:col-span-1">
        <TileHead title="Por técnica" href="/admin/colecciones" />
        <ul className="mt-4 space-y-3">
          {byCategory.map((c) => (
            <li key={c.id} className="flex items-center gap-3">
              <span className={`size-3 shrink-0 rounded-full ${accentBg[c.accent]}`} aria-hidden />
              <span className="flex-1 truncate text-sm font-semibold">{c.name}</span>
              <span className="text-right text-xs text-muted">
                {c.products} prod.
                <br />
                <span className="text-cream">{c.sold} vendidos</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* Boletín */}
      <section className="col-span-2 flex flex-col justify-between rounded-3xl border border-line bg-ink-2 p-6">
        <TileHead title="Boletín" href="/admin/boletin" icon={<Users className="size-4 text-cyan" />} />
        <div className="mt-4 flex items-end justify-between gap-4">
          <div>
            <p className="font-display text-5xl leading-none text-cyan">{confirmedSubs}</p>
            <p className="mt-1 text-xs text-muted">suscriptores confirmados</p>
          </div>
          <p className="text-right text-xs text-muted">
            {pendingSubs} por confirmar
            {legalMissing.length > 0 && (
              <>
                <br />
                <Link href="/admin/ajustes#legal" className="text-yellow hover:underline">
                  Completa los datos legales
                </Link>
              </>
            )}
          </p>
        </div>
      </section>

      {/* Último mensaje */}
      <section className="col-span-2 flex flex-col justify-between rounded-3xl border border-line bg-ink-2 p-6">
        <TileHead title="Último mensaje" href="/admin/mensajes" icon={<Inbox className="size-4 text-pink" />} />
        {db.messages[0] ? (
          <div className="mt-4">
            <p className="line-clamp-2 text-sm">&ldquo;{db.messages[0].message}&rdquo;</p>
            <p className="mt-2 text-xs text-muted">
              {db.messages[0].name} · {formatDate(db.messages[0].createdAt)}
            </p>
          </div>
        ) : (
          <p className="mt-4 text-sm text-muted">Sin mensajes todavía.</p>
        )}
      </section>
    </div>
  );
}

function Stat({
  href,
  tone,
  icon,
  label,
  value,
  foot,
}: {
  href?: string;
  tone: string;
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
  foot: string;
}) {
  const body = (
    <>
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-bold tracking-[0.18em] uppercase opacity-80">{label}</span>
        {icon}
      </div>
      <div>
        <p className="font-display text-4xl leading-none md:text-5xl">{value}</p>
        <p className="mt-1 text-xs opacity-70">{foot}</p>
      </div>
    </>
  );
  const cls = `flex flex-col justify-between rounded-3xl p-5 transition ${tone}`;
  return href ? (
    <Link href={href} className={`${cls} hover:-translate-y-1`}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}

function TileHead({ title, href, icon }: { title: string; href?: string; icon?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between">
      <h2 className="flex items-center gap-2 text-xs font-bold tracking-[0.2em] text-muted uppercase">
        {icon}
        {title}
      </h2>
      {href && (
        <Link href={href} className="grid size-8 place-items-center rounded-full border border-line hover:border-cream" aria-label={`Ver ${title}`}>
          <ArrowUpRight className="size-4" />
        </Link>
      )}
    </div>
  );
}
