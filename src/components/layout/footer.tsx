import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Category, Settings } from "@/lib/types";
import { WA_MESSAGES, waLink } from "@/lib/whatsapp";
import { HideOn } from "./route-visibility";
import { NewsletterForm } from "../newsletter-form";

export function Footer({ settings, categories }: { settings: Settings; categories: Category[] }) {
  const year = new Date().getFullYear();
  const cols = [
    {
      title: "Tienda",
      links: [
        { href: "/tienda", label: "Todos los productos" },
        ...categories.map((c) => ({ href: `/tienda?categoria=${c.slug}`, label: c.name })),
      ],
    },
    {
      title: "Info",
      links: [
        { href: "/preguntas-frecuentes", label: "Preguntas frecuentes" },
        { href: "/politica-de-datos", label: "Política de datos" },
        { href: "/blog", label: "Blog" },
        { href: "/contacto", label: "Contacto" },
      ],
    },
    {
      title: "Conecta",
      links: [
        { href: settings.instagram, label: "Instagram", external: true },
        { href: settings.tiktok, label: "TikTok", external: true },
        { href: waLink(settings.whatsapp, WA_MESSAGES.hello), label: "WhatsApp", external: true },
      ],
    },
  ];

  return (
    <footer className="mt-24">
      {/* Comunidad (oculta en el carrito: nada compite con el cierre) */}
      <HideOn routes="checkout">
      <section className="container-plaza">
        <div className="grid grid-cols-1 items-center gap-6 rounded-3xl border border-line bg-ink-2 p-6 md:grid-cols-[1.2fr_1fr_1.3fr] md:p-10">
          <h2 className="font-display text-4xl leading-none md:text-5xl">
            Únete a la <span className="text-pink">comunidad</span> PLAZA
          </h2>
          <p className="text-sm leading-relaxed text-muted">
            Lanzamientos, piezas únicas y talleres, primero para ti.
          </p>
          <NewsletterForm />
        </div>
      </section>
      </HideOn>

      <div className="container-plaza mt-16 grid grid-cols-1 gap-12 border-t border-line pt-12 pb-8 lg:grid-cols-[1fr_2fr_1.2fr]">
        <div className="space-y-4">
          <Image src="/brand/wordmark.png" alt="PLAZA" width={160} height={64} className="h-10 w-auto" />
          <p className="max-w-xs text-sm text-muted">
            Esencia artesanal desde {settings.location}. Envíos a toda Colombia.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
          {cols.map((col) => (
            <div key={col.title}>
              <h3 className="eyebrow mb-4 !text-cream">{col.title}</h3>
              <ul className="space-y-2.5 pointer-coarse:space-y-0.5">
                {col.links.map((l) => (
                  <li key={l.label}>
                    {"external" in l ? (
                      <a
                        href={l.href}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-block text-xs font-medium tracking-wider text-muted uppercase hover:text-yellow pointer-coarse:py-2"
                      >
                        {l.label}
                      </a>
                    ) : (
                      <Link
                        href={l.href}
                        className="inline-block text-xs font-medium tracking-wider text-muted uppercase hover:text-yellow pointer-coarse:py-2"
                      >
                        {l.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <HideOn routes="checkout">
        <a
          href={waLink(settings.whatsapp, WA_MESSAGES.custom)}
          target="_blank"
          rel="noreferrer"
          className="group grain relative flex min-h-40 flex-col justify-between overflow-hidden rounded-3xl bg-yellow p-6 text-ink"
        >
          <span className="pr-10 font-display text-4xl leading-none">Pide tu personalizado</span>
          <span className="relative max-w-[15rem] text-sm">Cuéntanos tu idea por WhatsApp y envíanos fotos de referencia.</span>
          <ArrowUpRight className="absolute top-5 right-5 size-8 transition group-hover:rotate-45" />
          <Image
            src="/brand/croc.png"
            alt=""
            width={200}
            height={118}
            className="absolute -right-4 -bottom-3 w-24 opacity-25 brightness-0"
          />
        </a>
        </HideOn>
      </div>
      <div className="container-plaza flex flex-col gap-2 border-t border-line pt-6 pb-24 md:pb-6 text-[11px] tracking-[0.2em] text-muted uppercase sm:flex-row sm:justify-between">
        <span>© {year} PLAZA · Esencia artesanal</span>
        <span>Hecho a mano en {settings.location}</span>
      </div>
    </footer>
  );
}
