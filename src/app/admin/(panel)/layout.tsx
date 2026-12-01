import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { readDb } from "@/lib/db";
import { AdminNav } from "@/components/admin/admin-nav";

export const metadata: Metadata = {
  title: { default: "Panel", template: "%s · Panel PLAZA" },
  robots: { index: false },
};

export default async function PanelLayout({ children }: LayoutProps<"/admin">) {
  await requireAdmin();
  const db = await readDb();
  const badges = {
    pedidos: db.orders.filter((o) => o.status === "nuevo").length,
    mensajes: db.messages.filter((m) => !m.read).length,
  };

  return (
    <div className="min-h-svh lg:grid lg:grid-cols-[16rem_1fr]">
      <AdminNav badges={badges} />
      <main className="min-w-0 p-4 md:p-8">{children}</main>
    </div>
  );
}
