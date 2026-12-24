import type { Metadata } from "next";
import { AdminHeader } from "@/components/admin/bits";
import { RecipeForm } from "@/components/admin/editor";
import { listProducts } from "@/lib/admin/data";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Add recipe" };

export default async function NewRecipePage() {
  await requireAdmin();
  const products = await listProducts();
  return (
    <>
      <AdminHeader title="Add recipe" />
      <RecipeForm products={products.map(({ slug, name }) => ({ slug, name }))} />
    </>
  );
}
