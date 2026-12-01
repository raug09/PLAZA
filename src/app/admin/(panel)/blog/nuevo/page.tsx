import type { Metadata } from "next";
import { PostForm } from "@/components/admin/forms";
import { PageHeader } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Nueva entrada" };

export default function NewPost() {
  return (
    <>
      <PageHeader title="Nueva entrada" />
      <PostForm />
    </>
  );
}
