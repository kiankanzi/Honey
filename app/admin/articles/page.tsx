import type { Metadata } from "next";
import Link from "next/link";
import { DeleteButton, SavedNote } from "@/components/admin/actions";
import { AdminHeader, Nothing, Panel, Tag, one } from "@/components/admin/bits";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { deleteArticle } from "@/lib/actions/admin";
import { listArticles } from "@/lib/admin/data";
import { requireAdmin } from "@/lib/auth";
import { shortDate, plural } from "@/lib/format";

export const metadata: Metadata = { title: "Articles" };

export default async function ArticlesPage({ searchParams }: PageProps<"/admin/articles">) {
  await requireAdmin();
  const { saved } = await searchParams;
  const rows = await listArticles();
  return (
    <>
      <SavedNote saved={one(saved)} path="/admin/articles" what="Article" />
      <AdminHeader title="Articles" note={plural(rows.length, "article")}>
        <Button asChild>
          <Link href="/admin/articles/new">Add article</Link>
        </Button>
      </AdminHeader>
      <Panel>
        {rows.length ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="ps-5">Title</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="pe-3">
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="min-w-64 ps-5 whitespace-normal">
                    <Link href={`/admin/articles/${r.id}`} className="font-medium hover:underline">
                      {r.title}
                    </Link>
                    {r.featured && <span className="block text-muted-foreground">Shown first</span>}
                  </TableCell>
                  <TableCell>{r.status === "published" ? <Tag tone="go">Published</Tag> : <Tag tone="off">Draft</Tag>}</TableCell>
                  <TableCell>{r.category}</TableCell>
                  <TableCell>{shortDate(r.publishedAt)}</TableCell>
                  <TableCell className="pe-3 text-end">
                    <DeleteButton what={r.title} detail="It's removed from the site for good. To take it down for a while, change it to a draft instead." action={deleteArticle.bind(null, r.id)} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <Nothing>Nothing here yet.</Nothing>
        )}
      </Panel>
    </>
  );
}
