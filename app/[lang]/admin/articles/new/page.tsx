import { connection } from "next/server";
import { AdminHeader } from "@/components/admin/bits";
import { ArticleForm } from "@/components/admin/editor";
import { titled } from "@/lib/admin/titled";
import { requireAdmin } from "@/lib/auth";
import { two } from "@/lib/i18n";
import { pageLang } from "@/lib/lang";

export const generateMetadata = titled("یادداشت تازه", "Add article");

export default async function NewArticlePage() {
  const lang = await pageLang();
  await requireAdmin(lang);
  await connection();
  return (
    <>
      <AdminHeader title={two(lang)("یادداشت تازه", "Add article")} />
      <ArticleForm today={new Date().getTime()} />
    </>
  );
}
