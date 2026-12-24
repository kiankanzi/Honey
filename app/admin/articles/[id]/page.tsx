import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminHeader } from "@/components/admin/bits";
import { ArticleForm } from "@/components/admin/editor";
import { Button } from "@/components/ui/button";
import { getArticleForEdit } from "@/lib/admin/data";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Edit article" };

export default async function EditArticlePage({ params }: PageProps<"/admin/articles/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const article = await getArticleForEdit(id);
  if (!article) notFound();
  return (
    <>
      <AdminHeader title={article.title}>
        {article.status === "published" && (
          <Button asChild variant="outline">
            <Link href={`/journal/${article.slug}`}>View on site</Link>
          </Button>
        )}
      </AdminHeader>
      <ArticleForm key={article.id} article={article} today="" />
    </>
  );
}
