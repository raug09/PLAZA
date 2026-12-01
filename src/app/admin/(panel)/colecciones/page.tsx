import type { Metadata } from "next";
import { CategoryForm } from "@/components/admin/forms";
import { PageHeader } from "@/components/admin/ui";
import { readDb } from "@/lib/db";

export const metadata: Metadata = { title: "Colecciones" };

export default async function CategoriesAdmin() {
  const db = await readDb();
  const categories = [...db.categories].sort((a, b) => a.order - b.order);
  return (
    <>
      <PageHeader title="Colecciones" description="Cada técnica es una colección. ¿Aprendiste una nueva? Agrégala aquí." />
      <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
        {categories.map((c) => (
          <CategoryForm key={`${c.id}-${c.order}`} category={c} count={db.products.filter((p) => p.categoryId === c.id).length} />
        ))}
        <CategoryForm key={`new-${categories.length}`} />
      </div>
    </>
  );
}
