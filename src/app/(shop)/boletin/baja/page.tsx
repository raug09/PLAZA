import type { Metadata } from "next";
import { unsubscribeByToken } from "@/app/actions";
import { TokenAction } from "../token-action";

export const metadata: Metadata = { title: "Darte de baja", robots: { index: false } };

export default async function UnsubscribePage({ searchParams }: PageProps<"/boletin/baja">) {
  const sp = await searchParams;
  const e = typeof sp.e === "string" ? sp.e : "";
  const t = typeof sp.t === "string" ? sp.t : "";
  return (
    <div className="container-plaza max-w-2xl pt-16">
      <h1 className="font-display text-[clamp(2.5rem,11vw,3.75rem)] leading-none md:text-7xl">¿Te das de baja?</h1>
      <p className="mt-6 text-cream/80">
        Dejarás de recibir el boletín de PLAZA. Tus pedidos y conversaciones por WhatsApp no se ven afectados.
      </p>
      <TokenAction action={unsubscribeByToken.bind(null, e, t)} label="Sí, darme de baja" pendingLabel="Procesando…" />
    </div>
  );
}
