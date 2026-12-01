"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, ShoppingBag, X } from "lucide-react";
import { useCart } from "../cart/cart-context";

export const NAV = [
  { href: "/tienda", label: "Tienda" },
  { href: "/colecciones", label: "Colecciones" },
  { href: "/blog", label: "Blog" },
  { href: "/preguntas-frecuentes", label: "Preguntas" },
  { href: "/contacto", label: "Contacto" },
];

export function Header() {
  const pathname = usePathname();
  const { count, setOpen, ready } = useCart();
  const [menu, setMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- cerrar menú al navegar
    setMenu(false);
  }, [pathname]);

  return (
    <header
      className={`sticky top-0 z-40 transition-colors duration-300 ${
        scrolled || menu ? "border-b border-line bg-ink/90 backdrop-blur-xl" : "bg-transparent"
      }`}
    >
      <div className="container-plaza flex h-16 items-center justify-between gap-6 md:h-20">
        <Link href="/" className="flex min-h-11 items-center gap-2" aria-label="PLAZA, inicio">
          <Image src="/brand/croc.png" alt="" width={56} height={33} className="h-7 w-auto" priority />
          <Image
            src="/brand/wordmark.png"
            alt="PLAZA"
            width={120}
            height={48}
            className="h-7 w-auto md:h-8"
            priority
          />
        </Link>

        <nav aria-label="Principal" className="hidden lg:block">
          <ul className="flex items-center gap-8">
            {NAV.map((item) => {
              const active = pathname.startsWith(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={`text-[11px] font-semibold tracking-[0.2em] uppercase transition hover:text-yellow ${
                      active ? "text-yellow" : "text-cream/80"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="flex min-h-11 items-center gap-2 rounded-full px-3 py-2 text-[11px] font-semibold tracking-[0.2em] uppercase hover:text-yellow"
            aria-label={`Abrir carrito (${count} productos)`}
          >
            <ShoppingBag className="size-4" />
            <span className="hidden sm:inline">Carrito</span>
            <span className="grid min-w-5 place-items-center rounded-full bg-pink px-1.5 text-[11px] font-bold text-ink">
              {ready ? count : 0}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setMenu((m) => !m)}
            className="grid size-11 place-items-center rounded-full bg-yellow text-ink lg:hidden"
            aria-label={menu ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={menu}
          >
            {menu ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {menu && (
        <nav aria-label="Móvil" className="container-plaza pb-6 lg:hidden">
          <ul className="grid gap-1">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="block rounded-2xl px-4 py-3 font-display text-3xl hover:bg-ink-2 hover:text-yellow"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
