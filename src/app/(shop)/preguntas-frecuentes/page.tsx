import type { Metadata } from "next";
import { Plus } from "lucide-react";
import { getFaqs, getSettings } from "@/lib/queries";
import { waLink } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "Preguntas frecuentes",
  description: "Pedidos, envíos, pagos y personalizados en PLAZA.",
};

export default async function FaqPage() {
  const [faqs, settings] = await Promise.all([getFaqs(), getSettings()]);
  return (
    <div className="container-plaza grid gap-12 pt-10 lg:grid-cols-[1fr_1.6fr]">
      <div>
        <h1 className="font-display text-7xl leading-[0.9] uppercase">
          Preguntas <span className="text-cyan">frecuentes</span>
        </h1>
        <p className="mt-6 max-w-sm text-sm text-muted">¿No encuentras tu respuesta? Escríbenos y te ayudamos.</p>
        <a href={waLink(settings.whatsapp, "¡Hola PLAZA! Tengo una pregunta.")} target="_blank" rel="noreferrer" className="btn-primary mt-6">
          Preguntar por WhatsApp
        </a>
      </div>
      <div className="divide-y divide-line border-y border-line">
        {faqs.map((f, i) => (
          <details key={f.id} className="group py-2" open={i === 0}>
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-lg font-bold [&::-webkit-details-marker]:hidden">
              {f.question}
              <Plus className="size-5 shrink-0 text-yellow transition group-open:rotate-45" />
            </summary>
            <p className="pb-5 text-sm leading-relaxed text-cream/75">{f.answer}</p>
          </details>
        ))}
      </div>
    </div>
  );
}
