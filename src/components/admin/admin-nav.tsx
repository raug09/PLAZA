"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CircleHelp,
  ExternalLink,
  Inbox,
  Mail,
  LayoutGrid,
  LogOut,
  Newspaper,
  Package,
  Receipt,
  Settings,
  Shapes,
} from "lucide-react";
import { logout } from "@/app/admin/actions";

const ITEMS = [
  { href: "/admin", label: "Inicio", icon: LayoutGrid, exact: true },
  { href: "/admin/pedidos", label: "Pedidos", icon: Receipt, badge: "pedidos" },
  { href: "/admin/productos", label: "Productos", icon: Package },
  { href: "/admin/colecciones", label: "Colecciones", icon: Shapes },
  { href: "/admin/blog", label: "Blog", icon: Newspaper },
  { href: "/admin/faq", label: "Preguntas", icon: CircleHelp },
  { href: "/admin/mensajes", label: "Mensajes", icon: Inbox, badge: "mensajes" },
  { href: "/admin/boletin", label: "Boletín", icon: Mail },
  { href: "/admin/ajustes", label: "Ajustes", icon: Settings },
] as const;

export function AdminNav({ badges }: { badges: Record<"pedidos" | "mensajes", number> }) {
  const pathname = usePathname();
  return (
    <aside className="sticky top-0 z-30 border-b border-line bg-ink-2 lg:h-svh lg:border-r lg:border-b-0">
      <div className="flex h-full flex-col gap-4 p-4">
        <Link href="/admin" className="hidden items-center gap-2 px-2 pt-2 lg:flex">
          <Image src="/brand/croc.png" alt="" width={48} height={28} className="h-7 w-auto" />
          <Image src="/brand/wordmark.png" alt="PLAZA" width={100} height={40} className="h-7 w-auto" />
        </Link>
        <nav aria-label="Panel" className="-mx-4 overflow-x-auto px-4 lg:mx-0 lg:mt-4 lg:overflow-visible lg:px-0">
          <ul className="flex gap-1 lg:flex-col">
            {ITEMS.map((item) => {
              const active = "exact" in item ? pathname === item.href : pathname.startsWith(item.href);
              const count = "badge" in item ? badges[item.badge] : 0;
              const Icon = item.icon;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-semibold whitespace-nowrap transition ${
                      active ? "bg-violet text-white" : "text-muted hover:bg-ink-3 hover:text-cream"
                    }`}
                  >
                    <Icon className="size-4" />
                    {item.label}
                    {count > 0 && (
                      <span className="ml-auto grid min-w-5 place-items-center rounded-full bg-yellow px-1.5 text-[11px] font-bold text-ink">
                        {count}
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
            <li className="lg:hidden">
              <form action={logout}>
                <button
                  type="submit"
                  className="flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-semibold whitespace-nowrap text-muted hover:text-pink"
                >
                  <LogOut className="size-4" /> Salir
                </button>
              </form>
            </li>
          </ul>
        </nav>
        <div className="mt-auto hidden space-y-1 lg:block">
          <Link
            href="/"
            target="_blank"
            className="flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-semibold text-muted hover:bg-ink-3 hover:text-cream"
          >
            <ExternalLink className="size-4" /> Ver tienda
          </Link>
          <form action={logout}>
            <button
              type="submit"
              className="flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-semibold text-muted hover:bg-ink-3 hover:text-pink"
            >
              <LogOut className="size-4" /> Cerrar sesión
            </button>
          </form>
        </div>
      </div>
    </aside>
  );
}
