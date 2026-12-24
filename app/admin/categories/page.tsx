import type { Metadata } from "next";
import { DeleteButton } from "@/components/admin/actions";
import { AdminHeader, Nothing, Panel } from "@/components/admin/bits";
import { CategoryDialog } from "@/components/admin/category-dialog";
import { deleteCategory } from "@/lib/actions/admin";
import { listCategories } from "@/lib/admin/data";
import { requireAdmin } from "@/lib/auth";
import { plural } from "@/lib/format";

export const metadata: Metadata = { title: "Categories" };

export default async function CategoriesPage() {
  await requireAdmin();
  const rows = await listCategories();
  return (
    <>
      <AdminHeader title="Categories" note="These are the filters in the shop.">
        <CategoryDialog />
      </AdminHeader>
      <Panel>
        {rows.length ? (
          <ul className="divide-y">
            {rows.map(({ count, ...c }) => (
              <li key={c.id} className="flex flex-wrap items-center gap-x-6 gap-y-3 px-5 py-4">
                <div className="min-w-48 flex-1">
                  <p className="font-medium">{c.name}</p>
                  <p className="text-sm text-muted-foreground">{c.description || "No description"}</p>
                </div>
                <p className="text-sm text-muted-foreground">{plural(count, "product")}</p>
                <div className="flex gap-1.5">
                  <CategoryDialog category={c} />
                  <DeleteButton what={c.name} detail="Only an empty category can be deleted." action={deleteCategory.bind(null, c.id)} />
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <Nothing>No categories yet. Products need one, so add it first.</Nothing>
        )}
      </Panel>
    </>
  );
}
