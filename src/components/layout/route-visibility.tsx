"use client";

import { usePathname } from "next/navigation";

/**
 * Rutas donde ya hay un camino propio a WhatsApp (o donde nada debe competir
 * con el cierre del pedido). Ahí se ocultan los accesos genéricos.
 */
const FOCUSED_ROUTES = ["/carrito", "/contacto", "/boletin"];
const PRODUCT_ROUTE = /^\/tienda\/[^/]+$/;

export function isFocusedRoute(pathname: string) {
  return FOCUSED_ROUTES.some((r) => pathname === r || pathname.startsWith(`${r}/`)) || PRODUCT_ROUTE.test(pathname);
}

/** Oculta su contenido en las rutas indicadas. */
export function HideOn({
  routes,
  children,
}: {
  routes: "checkout" | "focused";
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const hidden = routes === "checkout" ? pathname === "/carrito" : isFocusedRoute(pathname);
  return hidden ? null : <>{children}</>;
}
