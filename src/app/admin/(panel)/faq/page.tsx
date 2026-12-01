import type { Metadata } from "next";
import { FaqForm } from "@/components/admin/forms";
import { PageHeader } from "@/components/admin/ui";
import { readDb } from "@/lib/db";

export const metadata: Metadata = { title: "Preguntas frecuentes" };

export default async function FaqAdmin() {
  const db = await readDb();
  const faqs = [...db.faqs].sort((a, b) => a.order - b.order);
  return (
    <>
      <PageHeader title="Preguntas frecuentes" description="Se muestran en este orden en la página de preguntas frecuentes." />
      <div className="grid gap-4 xl:grid-cols-2">
        {faqs.map((f) => (
          <FaqForm key={`${f.id}-${f.order}`} faq={f} />
        ))}
        <FaqForm key={`new-${faqs.length}`} />
      </div>
    </>
  );
}
