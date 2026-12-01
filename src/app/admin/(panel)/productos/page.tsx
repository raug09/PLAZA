import type { Metadata } from "next";
import Link from "next/link";
import { Eye, EyeOff, Star } from "lucide-react";
import { toggleProduct } from "@/app/admin/actions";
import { EmptyState, PageHeader } from "@/components/admin/ui";
import { ProductImage } from "@/components/product-image";
import { readDb } from "@/lib/db";
import { formatPrice } from "@/lib/format";

export const metadata: Metadata = { title: "Productos" };

export default async function ProductsAdmin({ searchParams }: PageProps<"/admin/productos">) {
  const sp = await searchParams;
  const cat = typeof sp.cat === "string" ? sp.cat : "";
  const db = await readDb();
  const catById = new Map(db.categories.map((c) => [c.id, c]));
  const products = db.products.filter((p) => !cat || p.categoryId === cat);

  return (
    <>
      <PageHeader
        title="Productos"
        description={`${db.products.length} productos en total`}
        action={{ href: "/admin/productos/nuevo", label: "+ Nuevo producto" }}
      />

      <div className="mb-6 flex flex-wrap gap-2">
        <Link href="/admin/productos" className={`rounded-full px-4 py-2 text-xs font-bold uppercase ${!cat ? "bg-cream text-ink" : "border border-line text-muted"}`}>
          Todos
        </Link>
        {db.categories.map((c) => (
          <Link
            key={c.id}
            href={`/admin/productos?cat=${c.id}`}
            className={`rounded-full px-4 py-2 text-xs font-bold uppercase ${cat === c.id ? "bg-cream text-ink" : "border border-line text-muted"}`}
          >
            {c.name}
          </Link>
        ))}
      </div>

      {products.length === 0 ? (
        <EmptyState>No hay productos aquí todavía.</EmptyState>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {products.map((p) => {
            const c = catById.get(p.categoryId);
            return (
              <article key={p.id} className={`overflow-hidden rounded-3xl border border-line bg-ink-2 ${p.published ? "" : "opacity-60"}`}>
                <Link href={`/admin/productos/${p.id}`} className="relative block aspect-[4/3]">
                  <ProductImage src={p.images[0]} alt={p.name} accent={c?.accent} sizes="300px" />
                  {!p.published && (
                    <span className="absolute top-3 left-3 rounded-full bg-ink px-3 py-1 text-[11px] font-bold uppercase">Oculto</span>
                  )}
                </Link>
                <div className="flex items-start justify-between gap-2 p-4">
                  <Link href={`/admin/productos/${p.id}`} className="min-w-0 hover:text-yellow">
                    <p className="truncate font-bold">{p.name}</p>
                    <p className="text-xs text-muted">
                      {c?.name} · {formatPrice(p.price)} ·{" "}
                      {p.stock === null ? "a pedido" : p.stock === 0 ? <span className="text-pink">agotado</span> : `${p.stock} und`}
                    </p>
                  </Link>
                  <div className="flex shrink-0 gap-1">
                    <form action={toggleProduct.bind(null, p.id, "featured")}>
                      <button
                        className={`grid size-8 place-items-center rounded-full ${p.featured ? "text-yellow" : "text-muted hover:text-cream"}`}
                        aria-label={p.featured ? "Quitar de destacados" : "Destacar"}
                        title={p.featured ? "Quitar de destacados" : "Destacar en el inicio"}
                      >
                        <Star className="size-4" fill={p.featured ? "currentColor" : "none"} />
                      </button>
                    </form>
                    <form action={toggleProduct.bind(null, p.id, "published")}>
                      <button
                        className="grid size-8 place-items-center rounded-full text-muted hover:text-cream"
                        aria-label={p.published ? "Ocultar" : "Publicar"}
                        title={p.published ? "Ocultar de la tienda" : "Publicar en la tienda"}
                      >
                        {p.published ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
                      </button>
                    </form>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </>
  );
}
