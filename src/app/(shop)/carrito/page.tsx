import type { Metadata } from "next";
import { getSettings } from "@/lib/queries";
import { Checkout } from "./checkout";

export const metadata: Metadata = { title: "Finalizar pedido" };

export default async function CartPage() {
  const settings = await getSettings();
  return (
    <div className="container-plaza pt-10">
      <h1 className="font-display text-7xl leading-none uppercase md:text-8xl">Tu pedido</h1>
      <p className="mt-4 max-w-xl text-sm text-muted">
        Llena tus datos y te llevamos a WhatsApp con el resumen listo para enviar. Allí confirmamos
        disponibilidad, valor del envío y forma de pago.
      </p>
      <Checkout shippingNote={settings.shippingNote} />
    </div>
  );
}
