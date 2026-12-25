import { notFound } from "next/navigation";
import { AdminHeader } from "@/components/admin/bits";
import { ArticleForm } from "@/components/admin/editor";
import { Link } from "@/components/store/lang";
import { Button } from "@/components/ui/button";
import { getArticleForEdit } from "@/lib/admin/data";
import { titleOf } from "@/lib/admin/fields";
import { titled } from "@/lib/admin/titled";
import { requireAdmin } from "@/lib/auth";
import { two } from "@/lib/i18n";
import { pageLang } from "@/lib/lang";

export const generateMetadata = titled("ویرایش یادداشت", "Edit article");

export default async function EditArticlePage({ params }: PageProps<"/[lang]/admin/articles/[id]">) {
  const lang = await pageLang();
  await requireAdmin(lang);
  const { id } = await params;
  const article = await getArticleForEdit(id);
  if (!article) notFound();
  return (
    <>
      <AdminHeader title={titleOf(lang, article)}>
        {article.status === "published" && (
          <Button asChild variant="outline">
            <Link href={`/journal/${article.slug}`}>{two(lang)("دیدن در سایت", "View on site")}</Link>
          </Button>
        )}
      </AdminHeader>
      <ArticleForm key={article.id} article={article} today={0} />
    </>
  );
}
