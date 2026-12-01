import type { Metadata } from "next";
import { getSettings } from "@/lib/queries";
import { Checkout } from "./checkout";

export const metadata: Metadata = { title: "Finalizar pedido" };

export default async function CartPage() {
  const settings = await getSettings();
  return (
    <div className="container-plaza pt-10">
      <h1 className="font-display text-[clamp(2.75rem,13vw,6rem)] leading-none uppercase">Tu pedido</h1>
      <Checkout shippingNote={settings.shippingNote} />
    </div>
  );
}
