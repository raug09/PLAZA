import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ProductImage } from "@/components/product-image";
import { formatDate } from "@/lib/format";
import { getPublishedPosts } from "@/lib/queries";
import type { Accent } from "@/lib/types";

export const metadata: Metadata = {
  title: "Blog",
  description: "Procesos, técnicas y cuidados de las piezas PLAZA.",
};

const ACCENTS: Accent[] = ["violet", "pink", "cyan", "yellow"];

export default async function BlogPage() {
  const posts = await getPublishedPosts();
  return (
    <div className="container-plaza pt-10">
      <h1 className="font-display text-[clamp(2.75rem,13vw,6rem)] leading-none uppercase">Blog</h1>
      <p className="mt-4 max-w-xl text-sm text-muted">Historias del taller, técnicas y cómo cuidar tus piezas.</p>

      {posts.length === 0 ? (
        <p className="mt-16 text-muted">Pronto publicaremos nuestras primeras historias.</p>
      ) : (
        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post, i) => (
            <Link
              key={post.id}
              href={`/blog/${post.slug}`}
              className="group overflow-hidden rounded-3xl border border-line bg-ink-2 transition hover:border-pink"
            >
              <div className="relative aspect-[16/10] overflow-hidden">
                <ProductImage
                  src={post.cover}
                  alt=""
                  accent={ACCENTS[i % ACCENTS.length]}
                  sizes="(min-width: 1024px) 33vw, 100vw"
                  className="transition duration-500 group-hover:scale-105"
                />
              </div>
              <div className="p-6">
                <h2 className="font-display text-3xl leading-none group-hover:text-pink">{post.title}</h2>
                <p className="mt-3 text-sm text-cream/80">{post.excerpt}</p>
                <p className="mt-3 text-xs text-muted">{formatDate(post.createdAt)}</p>
                <span className="mt-5 inline-flex items-center gap-1 text-xs font-bold tracking-[0.2em] uppercase">
                  Leer <ArrowUpRight className="size-4" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
