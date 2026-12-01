import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { deleteProduct } from "@/app/admin/actions";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { ProductForm } from "@/components/admin/product-form";
import { readDb } from "@/lib/db";

export const metadata: Metadata = { title: "Editar producto" };

export default async function EditProduct({ params, searchParams }: PageProps<"/admin/productos/[id]">) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const db = await readDb();
  const product = db.products.find((p) => p.id === id);
  if (!product) notFound();
  const categories = [...db.categories].sort((a, b) => a.order - b.order);

  return (
    <>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <Link href="/admin/productos" className="mb-3 inline-flex items-center gap-2 text-xs font-semibold text-muted uppercase hover:text-cream">
            <ArrowLeft className="size-4" /> Productos
          </Link>
          <h1 className="font-display text-5xl leading-none">{product.name}</h1>
        </div>
        <div className="flex gap-2">
          {product.published && (
            <Link href={`/tienda/${product.slug}`} target="_blank" className="btn-ghost">
              Ver en tienda <ExternalLink className="size-4" />
            </Link>
          )}
          <form action={deleteProduct.bind(null, product.id)}>
            <ConfirmButton message={`¿Eliminar "${product.name}"? Esta acción no se puede deshacer.`}>
              Eliminar
            </ConfirmButton>
          </form>
        </div>
      </div>
      <ProductForm product={product} categories={categories} justCreated={sp.nuevo === "1"} />
    </>
  );
}
