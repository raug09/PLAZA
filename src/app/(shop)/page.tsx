import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Gem, Hand, MessageCircle, Truck } from "lucide-react";
import { ProductCard } from "@/components/product-card";
import { ProductImage } from "@/components/product-image";
import { accentBg, formatDate, onAccent } from "@/lib/format";
import { getCategories, getPublishedPosts, getPublishedProducts, getSettings } from "@/lib/queries";

const FEATURES = [
  { icon: Hand, title: "Hecho", sub: "a mano" },
  { icon: Gem, title: "Piezas", sub: "únicas" },
  { icon: Truck, title: "Envíos a", sub: "toda Colombia" },
  { icon: MessageCircle, title: "Pedido por", sub: "WhatsApp" },
];

export default async function HomePage() {
  const [settings, categories, products, posts] = await Promise.all([
    getSettings(),
    getCategories(),
    getPublishedProducts(),
    getPublishedPosts(),
  ]);
  const catById = new Map(categories.map((c) => [c.id, c]));
  const featured = products.filter((p) => p.featured).slice(0, 4);
  const latest = (featured.length >= 4 ? featured : products).slice(0, 4);
  const promo = products.slice(0, 3);
  const [first, ...rest] = settings.heroTitle.split(". ");

  return (
    <>
      {/* HERO */}
      <section className="relative -mt-16 overflow-hidden pt-16 md:-mt-20 md:pt-20">
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          <div className="absolute top-10 right-[8%] size-[28rem] rounded-full bg-violet/40 blur-[120px]" />
          <div className="absolute right-[30%] bottom-0 size-80 rounded-full bg-pink/25 blur-[110px]" />
          <div className="absolute top-1/3 -left-20 size-72 rounded-full bg-cyan/10 blur-[100px]" />
        </div>
        <span
          aria-hidden
          className="text-outline pointer-events-none absolute top-1/2 -right-8 hidden -translate-y-1/2 font-display text-[22rem] leading-none select-none lg:block [writing-mode:vertical-rl]"
        >
          PLAZA
        </span>

        <div className="container-plaza relative grid min-h-[calc(100svh-6rem)] items-center gap-10 py-12 lg:grid-cols-[1.1fr_1fr]">
          <div className="relative z-10">
            <p className="eyebrow mb-6 flex items-center gap-3">
              <span className="h-px w-10 bg-yellow" /> Esencia artesanal · {settings.location}
            </p>
            <h1 className="font-display text-[clamp(3.5rem,9vw,8.5rem)] leading-[0.85] uppercase">
              {first}
              {rest.length > 0 && "."}
              {rest.length > 0 && (
                <span className="mt-2 block text-yellow">{rest.join(". ")}</span>
              )}
            </h1>
            <p className="mt-8 max-w-md text-sm leading-relaxed text-cream/75">{settings.heroSubtitle}</p>
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <Link href="/tienda" className="btn-primary">
                Ver la tienda <ArrowUpRight className="size-4" />
              </Link>
              <Link
                href="/colecciones"
                className="flex items-center gap-2 text-xs font-bold tracking-[0.2em] uppercase hover:text-cyan"
              >
                Explorar <span className="size-2 rounded-full bg-cyan" />
              </Link>
            </div>
          </div>

          <div className="relative flex items-center justify-center">
            <div className="relative aspect-square w-full max-w-lg">
              <div className="absolute inset-[12%] rounded-full border border-dashed border-line" />
              <div className="absolute inset-[24%] rounded-full bg-violet/20" />
              <Image
                src="/brand/logo-full.png"
                alt="Logo de PLAZA: un cocodrilo sobre la palabra PLAZA"
                width={1200}
                height={931}
                priority
                className="absolute inset-0 m-auto w-[80%] animate-float drop-shadow-[0_20px_60px_rgba(123,70,248,.45)]"
              />
            </div>
            <Link
              href="/tienda"
              className="absolute top-0 right-0 hidden w-44 rounded-3xl border border-line bg-ink/70 p-5 backdrop-blur-md transition hover:border-yellow sm:block"
            >
              <p className="font-display text-3xl text-yellow">Nuevo</p>
              <p className="mt-2 text-[10px] leading-relaxed font-semibold tracking-[0.2em] uppercase">
                Piezas recién salidas del taller
              </p>
              <ArrowUpRight className="mt-3 size-4" />
              <div className="mt-4 flex items-center gap-2 text-[10px] font-bold tabular-nums">
                01 <span className="h-px flex-1 bg-line" /> {String(products.length).padStart(2, "0")}
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* FRANJA DE BENEFICIOS */}
      <section className="border-y border-line bg-ink-2" aria-label="Por qué PLAZA">
        <ul className="container-plaza grid grid-cols-2 gap-y-6 py-7 lg:grid-cols-4">
          {FEATURES.map(({ icon: Icon, title, sub }, i) => (
            <li key={title} className="flex items-center justify-center gap-4 lg:justify-between">
              <div className="flex items-center gap-3">
                <Icon className="size-7 text-cyan" strokeWidth={1.4} />
                <span className="text-[11px] leading-tight font-semibold tracking-[0.18em] uppercase">
                  {title}
                  <br />
                  {sub}
                </span>
              </div>
              {i < FEATURES.length - 1 && (
                <span className="hidden font-display text-3xl text-violet lg:block" aria-hidden>
                  +
                </span>
              )}
            </li>
          ))}
        </ul>
      </section>

      {/* COLECCIONES */}
      <section className="container-plaza mt-24 grid gap-8 lg:grid-cols-[18rem_1fr]">
        <div className="flex flex-col justify-between gap-8">
          <div>
            <h2 className="font-display text-6xl leading-[0.9] uppercase">
              Nuestras <span className="text-pink">técnicas</span>
            </h2>
            <p className="mt-5 max-w-xs text-sm text-muted">
              Cada técnica es una forma distinta de jugar con el color. Y seguimos aprendiendo más.
            </p>
          </div>
          <div>
            <Link
              href="/colecciones"
              className="inline-flex items-center gap-2 border-b border-line pb-2 text-xs font-bold tracking-[0.2em] uppercase hover:border-yellow hover:text-yellow"
            >
              Ver colecciones <ArrowUpRight className="size-4" />
            </Link>
            <p className="mt-8 flex gap-4 font-display text-2xl text-muted">
              {categories.map((c, i) => (
                <span key={c.id} className={i === 0 ? "text-yellow" : ""}>
                  {String(i + 1).padStart(2, "0")}
                </span>
              ))}
            </p>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {categories.slice(0, 3).map((c) => (
            <Link
              key={c.id}
              href={`/tienda?categoria=${c.slug}`}
              className={`group grain relative flex aspect-[16/10] flex-col sm:aspect-[3/4] justify-end overflow-hidden rounded-3xl p-6 ${accentBg[c.accent]} ${onAccent[c.accent]}`}
            >
              {c.image ? (
                <ProductImage src={c.image} alt="" className="transition duration-500 group-hover:scale-105" />
              ) : (
                <Image
                  src="/brand/croc.png"
                  alt=""
                  width={400}
                  height={237}
                  className="absolute top-6 left-1/2 w-1/2 -translate-x-1/2 sm:top-10 sm:w-3/4 -rotate-12 opacity-80 brightness-0 transition duration-500 group-hover:rotate-0"
                />
              )}
              <div className="relative flex items-end justify-between gap-3">
                <h3 className="font-display text-4xl leading-none uppercase">{c.name}</h3>
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-ink text-cream transition group-hover:rotate-45">
                  <ArrowUpRight className="size-4" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* PRODUCTOS DESTACADOS */}
      <section className="container-plaza mt-28">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow mb-3">Selección PLAZA</p>
            <h2 className="font-display text-6xl leading-none uppercase">Favoritos</h2>
          </div>
          <Link href="/tienda" className="btn-ghost">
            Ver todo <ArrowRight className="size-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-4">
          {latest.map((p) => (
            <ProductCard key={p.id} product={p} category={catById.get(p.categoryId)} />
          ))}
        </div>
      </section>

      {/* BANNER */}
      <section className="container-plaza mt-28">
        <div className="grid overflow-hidden rounded-3xl border border-line bg-ink-2 lg:grid-cols-[1fr_1.3fr]">
          <div className="grain relative min-h-72 overflow-hidden bg-yellow">
            <span className="absolute top-6 left-6 font-display text-6xl text-ink/80" aria-hidden>
              +
            </span>
            <Image
              src="/brand/croc.png"
              alt=""
              width={800}
              height={474}
              className="absolute top-1/2 left-1/2 w-[80%] -translate-x-1/2 -translate-y-1/2 -rotate-6 brightness-0"
            />
            <p className="absolute bottom-6 left-6 text-[9px] leading-relaxed font-bold tracking-[0.2em] text-ink uppercase">
              Hecho en Guarne
              <br />
              para toda Colombia
            </p>
          </div>
          <div className="flex flex-col justify-center gap-8 p-8 md:p-12">
            <h2 className="font-display text-6xl leading-[0.9] uppercase md:text-7xl">
              Hecho para
              <br />
              ser <span className="text-cyan">único.</span>
            </h2>
            <p className="max-w-sm text-sm text-muted">
              ¿Tienes una idea? Hacemos tapetes, joyas y accesorios personalizados. Cuéntanos qué
              imaginas y lo hacemos realidad.
            </p>
            <div className="flex flex-wrap items-center gap-6">
              <Link href="/contacto" className="btn-primary">
                Pedir personalizado <ArrowUpRight className="size-4" />
              </Link>
              <div className="flex gap-3">
                {promo.map((p) => (
                  <Link
                    key={p.id}
                    href={`/tienda/${p.slug}`}
                    className="relative size-16 overflow-hidden rounded-2xl border border-line md:size-20"
                    aria-label={p.name}
                  >
                    <ProductImage
                      src={p.images[0]}
                      alt={p.name}
                      accent={catById.get(p.categoryId)?.accent}
                      sizes="80px"
                    />
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BLOG */}
      {posts.length > 0 && (
        <section className="container-plaza mt-28">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-display text-6xl leading-none uppercase">
              Desde el <span className="text-violet">taller</span>
            </h2>
            <Link href="/blog" className="btn-ghost">
              Ir al blog <ArrowRight className="size-4" />
            </Link>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            {posts.slice(0, 2).map((post) => (
              <Link
                key={post.id}
                href={`/blog/${post.slug}`}
                className="group flex flex-col justify-between gap-10 rounded-3xl border border-line bg-ink-2 p-8 transition hover:border-pink"
              >
                <p className="eyebrow">{formatDate(post.createdAt)}</p>
                <div>
                  <h3 className="text-2xl font-bold group-hover:text-pink">{post.title}</h3>
                  <p className="mt-3 text-sm text-muted">{post.excerpt}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
