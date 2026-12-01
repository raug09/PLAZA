import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { deletePost } from "@/app/admin/actions";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { PostForm } from "@/components/admin/forms";
import { readDb } from "@/lib/db";

export const metadata: Metadata = { title: "Editar entrada" };

export default async function EditPost({ params }: PageProps<"/admin/blog/[id]">) {
  const { id } = await params;
  const db = await readDb();
  const post = db.posts.find((p) => p.id === id);
  if (!post) notFound();

  return (
    <>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <Link href="/admin/blog" className="mb-3 inline-flex items-center gap-2 text-xs font-semibold text-muted uppercase hover:text-cream">
            <ArrowLeft className="size-4" /> Blog
          </Link>
          <h1 className="font-display text-5xl leading-none">{post.title}</h1>
        </div>
        <div className="flex gap-2">
          {post.published && (
            <Link href={`/blog/${post.slug}`} target="_blank" className="btn-ghost">
              Ver <ExternalLink className="size-4" />
            </Link>
          )}
          <form action={deletePost.bind(null, post.id)}>
            <ConfirmButton message="¿Eliminar esta entrada?">Eliminar</ConfirmButton>
          </form>
        </div>
      </div>
      <PostForm key={post.id} post={post} />
    </>
  );
}
