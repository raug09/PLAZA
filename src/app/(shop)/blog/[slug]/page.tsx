import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { formatDate } from "@/lib/format";
import { getPublishedPosts } from "@/lib/queries";

async function getPost(slug: string) {
  return (await getPublishedPosts()).find((p) => p.slug === slug) ?? null;
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const post = await getPost((await params).slug);
  return post ? { title: post.title, description: post.excerpt } : {};
}

export default async function PostPage({ params }: PageProps<"/blog/[slug]">) {
  const post = await getPost((await params).slug);
  if (!post) notFound();

  return (
    <article className="container-plaza max-w-3xl pt-10">
      <Link
        href="/blog"
        className="-my-3 inline-flex min-h-11 items-center gap-2 py-3 text-sm text-muted hover:text-cream"
      >
        <ArrowLeft className="size-4" /> Volver al blog
      </Link>
      <h1 className="mt-10 font-display text-[clamp(2.25rem,8vw,4.5rem)] leading-[0.95]">{post.title}</h1>
      <p className="mt-6 text-lg text-cream/80">{post.excerpt}</p>
      <p className="mt-4 text-sm text-muted">{formatDate(post.createdAt)}</p>
      {post.cover && (
        <div className="relative mt-10 aspect-[16/9] overflow-hidden rounded-3xl">
          <Image src={post.cover} alt="" fill unoptimized className="object-cover" />
        </div>
      )}
      <div className="mt-10 max-w-[38rem] space-y-6 text-base leading-relaxed text-cream/85">
        {post.content.split(/\n\s*\n/).map((para, i) => (
          <p key={i}>{para}</p>
        ))}
      </div>
      <div className="mt-16 rounded-3xl bg-violet p-8 text-white">
        <p className="font-display text-4xl">¿Te gustó? Mira las piezas</p>
        <Link href="/tienda" className="btn-primary mt-6">
          Ir a la tienda
        </Link>
      </div>
    </article>
  );
}
