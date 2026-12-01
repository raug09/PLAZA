import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Hand, Truck } from "lucide-react";
import { AddToCartPanel } from "@/components/cart/add-to-cart";
import { ProductCard } from "@/components/product-card";
import { ProductGallery } from "@/components/product-gallery";
import { formatPrice } from "@/lib/format";
import { getCategories, getProductBySlug, getPublishedProducts, getSettings } from "@/lib/queries";
import { waLink } from "@/lib/whatsapp";

export async function generateMetadata({ params }: PageProps<"/tienda/[slug]">): Promise<Metadata> {
  const product = await getProductBySlug((await params).slug);
  if (!product) return {};
  return {
    title: product.name,
    description: product.shortDescription,
    openGraph: { images: product.images[0] ? [product.images[0]] : ["/brand/logo-full.png"] },
  };
}

export default async function ProductPage({ params }: PageProps<"/tienda/[slug]">) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const [categories, all, settings] = await Promise.all([
    getCategories(),
    getPublishedProducts(),
    getSettings(),
  ]);
  const catById = new Map(categories.map((c) => [c.id, c]));
  const category = catById.get(product.categoryId);
  const related = all
    .filter((p) => p.id !== product.id && p.categoryId === product.categoryId)
    .slice(0, 4);
  const soldOut = product.stock === 0;

  return (
    <div className="container-plaza pt-6">
      <Link
        href={category ? `/tienda?categoria=${category.slug}` : "/tienda"}
        className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.2em] text-muted uppercase hover:text-cream"
      >
        <ArrowLeft className="size-4" /> {category?.name ?? "Tienda"}
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
        <ProductGallery images={product.images} name={product.name} accent={category?.accent} />

        <div className="lg:sticky lg:top-28 lg:self-start">
          {product.badge && (
            <span className="mb-4 inline-block rounded-full bg-violet px-3 py-1 text-[10px] font-bold tracking-widest uppercase">
              {product.badge}
            </span>
          )}
          <h1 className="font-display text-6xl leading-[0.9] uppercase md:text-7xl">{product.name}</h1>
          <p className="mt-5 text-3xl font-bold text-yellow">
            {formatPrice(product.price)}
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <s className="ml-3 text-lg font-medium text-muted">{formatPrice(product.compareAtPrice)}</s>
            )}
          </p>
          <p className="mt-6 text-sm leading-relaxed text-cream/80">{product.shortDescription}</p>

          <div className="mt-8">
            <AddToCartPanel
              soldOut={soldOut}
              item={{
                productId: product.id,
                slug: product.slug,
                name: product.name,
                price: product.price,
                image: product.images[0],
                maxQty: product.stock,
              }}
            />
            <p className="mt-3 text-xs text-muted">
              {product.stock === null
                ? "Hecho a pedido · lo elaboramos especialmente para ti."
                : soldOut
                  ? "Agotado por ahora. Escríbenos y te avisamos cuando vuelva."
                  : product.stock <= 3
                    ? `¡Últimas ${product.stock} unidades!`
                    : "Disponible para envío."}
            </p>
            <a
              href={waLink(settings.whatsapp, `¡Hola PLAZA! Tengo una pregunta sobre "${product.name}".`)}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-block text-xs font-semibold tracking-wider text-cyan uppercase underline-offset-4 hover:underline"
            >
              Preguntar por WhatsApp
            </a>
          </div>

          <dl className="mt-10 divide-y divide-line border-y border-line text-sm">
            <div className="grid grid-cols-[8rem_1fr] gap-4 py-4">
              <dt className="eyebrow pt-0.5">Materiales</dt>
              <dd>{product.materials}</dd>
            </div>
            <div className="grid grid-cols-[8rem_1fr] gap-4 py-4">
              <dt className="eyebrow pt-0.5">Técnica</dt>
              <dd>{category?.name ?? "—"}</dd>
            </div>
          </dl>

          <div className="mt-8 space-y-4 text-sm leading-relaxed text-cream/80">
            {product.description.split(/\n\s*\n/).map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>

          <ul className="mt-8 grid gap-3 sm:grid-cols-2">
            <li className="flex items-start gap-3 rounded-2xl bg-ink-2 p-4 text-xs text-muted">
              <Hand className="size-5 shrink-0 text-pink" /> Hecho a mano en {settings.location}
            </li>
            <li className="flex items-start gap-3 rounded-2xl bg-ink-2 p-4 text-xs text-muted">
              <Truck className="size-5 shrink-0 text-cyan" /> {settings.shippingNote}
            </li>
          </ul>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-28">
          <h2 className="mb-8 font-display text-5xl uppercase">También te puede gustar</h2>
          <div className="grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} category={catById.get(p.categoryId)} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
