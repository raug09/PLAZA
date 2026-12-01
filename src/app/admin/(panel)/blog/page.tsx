import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState, PageHeader } from "@/components/admin/ui";
import { readDb } from "@/lib/db";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "Blog" };

export default async function BlogAdmin() {
  const db = await readDb();
  return (
    <>
      <PageHeader title="Blog" description="Procesos, técnicas, cuidados y novedades." action={{ href: "/admin/blog/nuevo", label: "+ Nueva entrada" }} />
      {db.posts.length === 0 ? (
        <EmptyState>Aún no hay entradas.</EmptyState>
      ) : (
        <ul className="divide-y divide-line rounded-3xl border border-line bg-ink-2">
          {db.posts.map((p) => (
            <li key={p.id}>
              <Link href={`/admin/blog/${p.id}`} className="flex items-center gap-4 p-5 hover:text-yellow">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold">{p.title}</p>
                  <p className="truncate text-xs text-muted">{p.excerpt}</p>
                </div>
                <span className="hidden text-xs text-muted sm:block">{formatDate(p.createdAt)}</span>
                <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold uppercase ${p.published ? "bg-cyan text-ink" : "bg-line text-muted"}`}>
                  {p.published ? "Publicada" : "Borrador"}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
