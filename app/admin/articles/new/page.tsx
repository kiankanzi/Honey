import type { Metadata } from "next";
import { connection } from "next/server";
import { AdminHeader } from "@/components/admin/bits";
import { ArticleForm } from "@/components/admin/editor";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Add article" };

export default async function NewArticlePage() {
  await requireAdmin();
  await connection();
  return (
    <>
      <AdminHeader title="Add article" />
      <ArticleForm today={new Date().toISOString().slice(0, 10)} />
    </>
  );
}
