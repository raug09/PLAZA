import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ProductImage } from "@/components/product-image";
import { accentBg, onAccent } from "@/lib/format";
import { getCategories, getPublishedProducts } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Colecciones",
  description: "Las técnicas artesanales de PLAZA: joyería, bisutería, tufting y más.",
};

export default async function CollectionsPage() {
  const [categories, products] = await Promise.all([getCategories(), getPublishedProducts()]);

  return (
    <div className="container-plaza pt-10">
      <h1 className="font-display text-7xl leading-none uppercase md:text-8xl">Colecciones</h1>
      <p className="mt-4 max-w-xl text-sm text-muted">
        PLAZA es aprender y crear. Cada colección es una técnica distinta, y la lista sigue creciendo.
      </p>

      <div className="mt-12 space-y-6">
        {categories.map((c, i) => {
          const items = products.filter((p) => p.categoryId === c.id);
          return (
            <section
              key={c.id}
              className="grid overflow-hidden rounded-3xl border border-line bg-ink-2 md:grid-cols-[1fr_1.4fr]"
            >
              <Link
                href={`/tienda?categoria=${c.slug}`}
                className={`group grain relative flex min-h-72 flex-col justify-between overflow-hidden p-8 ${accentBg[c.accent]} ${onAccent[c.accent]}`}
              >
                {c.image ? (
                  <ProductImage src={c.image} alt="" />
                ) : (
                  <Image
                    src="/brand/croc.png"
                    alt=""
                    width={400}
                    height={237}
                    className="absolute right-6 bottom-6 w-1/2 -rotate-12 opacity-70 brightness-0 transition group-hover:rotate-0"
                  />
                )}
                <span className="relative font-display text-3xl">{String(i + 1).padStart(2, "0")}</span>
                <div className="relative">
                  <h2 className="font-display text-6xl leading-none uppercase">{c.name}</h2>
                  <p className="mt-2 text-xs font-bold tracking-[0.2em] uppercase">{items.length} piezas</p>
                </div>
              </Link>
              <div className="flex flex-col justify-between gap-6 p-8">
                <p className="max-w-md text-sm leading-relaxed text-cream/80">{c.description}</p>
                <div className="grid grid-cols-3 gap-3">
                  {items.slice(0, 3).map((p) => (
                    <Link
                      key={p.id}
                      href={`/tienda/${p.slug}`}
                      className="group relative aspect-square overflow-hidden rounded-2xl"
                      aria-label={p.name}
                    >
                      <ProductImage
                        src={p.images[0]}
                        alt={p.name}
                        accent={c.accent}
                        sizes="200px"
                        className="transition group-hover:scale-105"
                      />
                    </Link>
                  ))}
                </div>
                <Link href={`/tienda?categoria=${c.slug}`} className="btn-ghost self-start">
                  Ver {c.name.toLowerCase()} <ArrowUpRight className="size-4" />
                </Link>
              </div>
            </section>
          );
        })}
      </div>

      <div className="mt-6 rounded-3xl border border-dashed border-line p-8 text-center">
        <p className="font-display text-4xl text-cyan">Próximamente…</p>
        <p className="mt-2 text-sm text-muted">Estamos aprendiendo nuevas técnicas. ¡Pronto habrá más!</p>
      </div>
    </div>
  );
}
