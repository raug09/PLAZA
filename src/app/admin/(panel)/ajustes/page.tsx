import type { Metadata } from "next";
import { SettingsForm } from "@/components/admin/forms";
import { PageHeader } from "@/components/admin/ui";
import { readDb } from "@/lib/db";

export const metadata: Metadata = { title: "Ajustes" };

export default async function SettingsAdmin() {
  const db = await readDb();
  return (
    <>
      <PageHeader title="Ajustes" description="Datos de contacto y textos generales del sitio." />
      <SettingsForm settings={db.settings} />
    </>
  );
}
