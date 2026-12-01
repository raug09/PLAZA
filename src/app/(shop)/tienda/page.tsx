import type { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";
import { ProductCard } from "@/components/product-card";
import { getCategories, getPublishedProducts } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Tienda",
  description: "Joyería, bisutería y tufting hechos a mano en Guarne, Antioquia.",
};

const SORTS = [
  { value: "nuevos", label: "Más nuevos" },
  { value: "precio-asc", label: "Menor precio" },
  { value: "precio-desc", label: "Mayor precio" },
];

export default async function ShopPage({ searchParams }: PageProps<"/tienda">) {
  const sp = await searchParams;
  const categoria = typeof sp.categoria === "string" ? sp.categoria : undefined;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const orden = typeof sp.orden === "string" ? sp.orden : "nuevos";

  const [categories, all] = await Promise.all([getCategories(), getPublishedProducts()]);
  const catById = new Map(categories.map((c) => [c.id, c]));
  const active = categories.find((c) => c.slug === categoria);

  const needle = q.toLowerCase();
  let products = all.filter(
    (p) =>
      (!active || p.categoryId === active.id) &&
      (!needle ||
        p.name.toLowerCase().includes(needle) ||
        p.shortDescription.toLowerCase().includes(needle) ||
        p.materials.toLowerCase().includes(needle)),
  );
  if (orden === "precio-asc") products = [...products].sort((a, b) => a.price - b.price);
  if (orden === "precio-desc") products = [...products].sort((a, b) => b.price - a.price);

  const href = (params: Record<string, string | undefined>) => {
    const next = new URLSearchParams();
    const merged = { categoria, q: q || undefined, orden: orden !== "nuevos" ? orden : undefined, ...params };
    for (const [k, v] of Object.entries(merged)) if (v) next.set(k, v);
    const s = next.toString();
    return s ? `/tienda?${s}` : "/tienda";
  };

  return (
    <div className="container-plaza pt-10">
      <header className="flex flex-col gap-8 border-b border-line pb-10 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="font-display text-[clamp(2.75rem,13vw,6rem)] leading-none uppercase">
            {active ? active.name : "Tienda"}
          </h1>
          <p className="mt-4 max-w-md text-sm text-muted">
            {active ? `${active.description} ` : ""}
            <span className="text-cream">
              {products.length} {products.length === 1 ? "pieza" : "piezas"}
            </span>
          </p>
        </div>
        <form action="/tienda" className="flex w-full max-w-sm items-center gap-2 rounded-full border border-line bg-ink-2 py-1.5 pr-1.5 pl-5 focus-within:border-violet">
          {categoria && <input type="hidden" name="categoria" value={categoria} />}
          <label htmlFor="q" className="sr-only">
            Buscar
          </label>
          <input
            id="q"
            name="q"
            defaultValue={q}
            placeholder="Buscar piezas…"
            className="h-11 min-w-0 flex-1 bg-transparent text-sm placeholder:text-muted focus:outline-none"
          />
          <button type="submit" className="grid size-11 place-items-center rounded-full bg-violet" aria-label="Buscar">
            <Search className="size-4" />
          </button>
        </form>
      </header>

      <div className="flex flex-col gap-4 py-6 md:flex-row md:items-center md:justify-between">
        <nav aria-label="Categorías" className="-mx-4 overflow-x-auto px-4">
          <ul className="flex gap-2">
            <li>
              <Chip href={href({ categoria: undefined })} active={!active}>
                Todo
              </Chip>
            </li>
            {categories.map((c) => (
              <li key={c.id}>
                <Chip href={href({ categoria: c.slug })} active={active?.id === c.id}>
                  {c.name}
                </Chip>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-1 text-[11px] font-semibold tracking-wider uppercase">
          <span className="mr-2 text-muted">Ordenar:</span>
          {SORTS.map((s) => (
            <Link
              key={s.value}
              href={href({ orden: s.value === "nuevos" ? undefined : s.value })}
              className={`rounded-full px-3 py-1.5 ${orden === s.value ? "bg-cream text-ink" : "text-muted hover:text-cream"}`}
            >
              {s.label}
            </Link>
          ))}
        </div>
      </div>

      {products.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-line py-24 text-center">
          <p className="font-display text-5xl text-violet">Nada por aquí</p>
          <p className="mt-3 text-sm text-muted">Prueba con otra búsqueda o categoría.</p>
          <Link href="/tienda" className="btn-ghost mt-6">
            Ver todo
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-4">
          <h2 className="sr-only">Productos</h2>
          {products.map((p, i) => (
            <ProductCard key={p.id} product={p} category={catById.get(p.categoryId)} priority={i < 4} />
          ))}
        </div>
      )}
    </div>
  );
}

function Chip({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`flex min-h-11 items-center rounded-full border px-5 py-2 text-[11px] font-bold tracking-[0.18em] whitespace-nowrap uppercase transition ${
        active ? "border-yellow bg-yellow text-ink" : "border-line text-cream/80 hover:border-cream"
      }`}
    >
      {children}
    </Link>
  );
}
