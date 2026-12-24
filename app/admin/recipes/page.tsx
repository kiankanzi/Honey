import type { Metadata } from "next";
import Link from "next/link";
import { DeleteButton, SavedNote } from "@/components/admin/actions";
import { AdminHeader, Nothing, Panel, Tag, one } from "@/components/admin/bits";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { deleteRecipe } from "@/lib/actions/admin";
import { listRecipes } from "@/lib/admin/data";
import { requireAdmin } from "@/lib/auth";
import { minutes, plural } from "@/lib/format";

export const metadata: Metadata = { title: "Recipes" };

export default async function RecipesPage({ searchParams }: PageProps<"/admin/recipes">) {
  await requireAdmin();
  const { saved } = await searchParams;
  const rows = await listRecipes();
  return (
    <>
      <SavedNote saved={one(saved)} path="/admin/recipes" what="Recipe" />
      <AdminHeader title="Recipes" note={plural(rows.length, "recipe")}>
        <Button asChild>
          <Link href="/admin/recipes/new">Add recipe</Link>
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
                <TableHead>Time</TableHead>
                <TableHead className="pe-3">
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="min-w-64 ps-5 whitespace-normal">
                    <Link href={`/admin/recipes/${r.id}`} className="font-medium hover:underline">
                      {r.title}
                    </Link>
                    {r.featured && <span className="block text-muted-foreground">Shown first</span>}
                  </TableCell>
                  <TableCell>{r.status === "published" ? <Tag tone="go">Published</Tag> : <Tag tone="off">Draft</Tag>}</TableCell>
                  <TableCell>{r.category}</TableCell>
                  <TableCell>{minutes(r.prepMinutes + r.cookMinutes)}</TableCell>
                  <TableCell className="pe-3 text-end">
                    <DeleteButton what={r.title} detail="It's removed from the site for good. To take it down for a while, change it to a draft instead." action={deleteRecipe.bind(null, r.id)} />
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
