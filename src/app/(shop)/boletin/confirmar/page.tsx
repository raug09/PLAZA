import type { Metadata } from "next";
import { confirmSubscription } from "@/app/actions";
import { TokenAction } from "../token-action";

export const metadata: Metadata = { title: "Confirmar suscripción", robots: { index: false } };

export default async function ConfirmPage({ searchParams }: PageProps<"/boletin/confirmar">) {
  const sp = await searchParams;
  const e = typeof sp.e === "string" ? sp.e : "";
  const t = typeof sp.t === "string" ? sp.t : "";
  return (
    <div className="container-plaza max-w-2xl pt-16">
      <h1 className="font-display text-[clamp(2.5rem,11vw,3.75rem)] leading-none md:text-7xl">Confirma tu suscripción</h1>
      <p className="mt-6 text-cream/80">
        Un clic y empiezas a recibir lanzamientos, piezas únicas y talleres de PLAZA. Puedes darte de baja cuando
        quieras desde cualquier correo.
      </p>
      <TokenAction action={confirmSubscription.bind(null, e, t)} label="Confirmar suscripción" pendingLabel="Confirmando…" />
    </div>
  );
}
