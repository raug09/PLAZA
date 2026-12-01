import type { Metadata } from "next";
import { PageHeader } from "@/components/admin/ui";
import { ProductForm } from "@/components/admin/product-form";
import { readDb } from "@/lib/db";

export const metadata: Metadata = { title: "Nuevo producto" };

export default async function NewProduct() {
  const db = await readDb();
  const categories = [...db.categories].sort((a, b) => a.order - b.order);
  return (
    <>
      <PageHeader title="Nuevo producto" />
      <ProductForm categories={categories} />
    </>
  );
}
