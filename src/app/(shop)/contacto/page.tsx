import type { Metadata } from "next";
import { AtSign, MapPin, MessageCircle } from "lucide-react";
import { getSettings } from "@/lib/queries";
import { WA_MESSAGES, waLink } from "@/lib/whatsapp";
import { ContactForm } from "./contact-form";

export const metadata: Metadata = {
  title: "Contacto",
  description: "Escríbele a PLAZA: pedidos personalizados, dudas y colaboraciones.",
};

export default async function ContactPage() {
  const s = await getSettings();
  const cards = [
    { icon: MessageCircle, label: "WhatsApp", value: "Escríbenos", href: waLink(s.whatsapp, WA_MESSAGES.hello), color: "bg-yellow text-ink" },
    { icon: AtSign, label: "Instagram", value: "@somos.plaza", href: s.instagram, color: "bg-pink text-ink" },
    { icon: MapPin, label: "Taller", value: s.location, color: "bg-violet text-white" },
  ];
  return (
    <div className="container-plaza pt-10">
      <h1 className="font-display text-[clamp(2.75rem,13vw,6rem)] leading-none uppercase">Hablemos</h1>
      <p className="mt-4 max-w-xl text-sm text-muted">
        ¿Una pieza personalizada? Escríbenos por WhatsApp con tu idea y fotos de referencia. Para colaboraciones u
        otras consultas, déjanos tu mensaje aquí.
      </p>
      <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_1.4fr]">
        <div className="grid gap-4">
          {cards.map(({ icon: Icon, label, value, href, color }) => {
            const inner = (
              <>
                <Icon className="size-7" />
                <div>
                  <p className="text-xs font-bold tracking-[0.2em] uppercase">{label}</p>
                  <p className="font-display text-3xl">{value}</p>
                </div>
              </>
            );
            return href ? (
              <a key={label} href={href} target="_blank" rel="noreferrer" className={`flex items-center gap-5 rounded-3xl p-6 transition hover:-translate-y-1 ${color}`}>
                {inner}
              </a>
            ) : (
              <div key={label} className={`flex items-center gap-5 rounded-3xl p-6 ${color}`}>
                {inner}
              </div>
            );
          })}
        </div>
        <ContactForm />
      </div>
    </div>
  );
}
