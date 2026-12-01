import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { formatPrice } from "@/lib/format";
import type { Category, Product } from "@/lib/types";
import { AddToCartIcon } from "./cart/add-to-cart";
import { ProductImage } from "./product-image";

export function ProductCard({
  product,
  category,
  priority,
}: {
  product: Product;
  category?: Category;
  priority?: boolean;
}) {
  const soldOut = product.stock === 0;
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-3xl border border-line bg-ink-2 transition hover:border-violet/60">
      <Link
        href={`/tienda/${product.slug}`}
        className="relative block aspect-[4/5] overflow-hidden"
        aria-label={product.name}
      >
        <ProductImage
          src={product.images[0]}
          alt={product.name}
          label={product.name}
          accent={category?.accent}
          priority={priority}
          className="transition duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          {product.badge ? (
            <span className="rounded-full bg-ink/85 px-3 py-1 text-[11px] font-bold tracking-widest text-yellow uppercase backdrop-blur">
              {product.badge}
            </span>
          ) : (
            <span />
          )}
          {soldOut && (
            <span className="rounded-full bg-pink px-3 py-1 text-[11px] font-bold tracking-widest text-ink uppercase">
              Agotado
            </span>
          )}
        </div>
        <span className="absolute right-3 bottom-3 grid size-9 translate-y-2 place-items-center rounded-full bg-cream text-ink opacity-0 transition group-hover:translate-y-0 group-hover:opacity-100">
          <ArrowUpRight className="size-4" />
        </span>
      </Link>
      <div className="flex flex-1 items-end justify-between gap-2 p-3 sm:gap-3 sm:p-4">
        <div className="min-w-0">
          <h3 className="line-clamp-2 text-[13px] leading-tight font-bold break-words uppercase sm:text-base">
            <Link href={`/tienda/${product.slug}`} className="hover:text-yellow">
              {product.name}
            </Link>
          </h3>
          {category && <p className="mt-1 text-xs text-muted">{category.name}</p>}
          <p className="mt-1 text-sm font-semibold tabular-nums">
            {formatPrice(product.price)}
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <s className="ml-2 text-xs opacity-60">{formatPrice(product.compareAtPrice)}</s>
            )}
          </p>
        </div>
        <AddToCartIcon
          soldOut={soldOut}
          item={{
            productId: product.id,
            slug: product.slug,
            name: product.name,
            price: product.price,
            image: product.images[0],
            maxQty: product.stock,
          }}
        />
      </div>
    </article>
  );
}
