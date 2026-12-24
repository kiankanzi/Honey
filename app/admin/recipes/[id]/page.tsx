import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminHeader } from "@/components/admin/bits";
import { RecipeForm } from "@/components/admin/editor";
import { Button } from "@/components/ui/button";
import { getRecipeForEdit, listProducts } from "@/lib/admin/data";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Edit recipe" };

export default async function EditRecipePage({ params }: PageProps<"/admin/recipes/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const [recipe, products] = await Promise.all([getRecipeForEdit(id), listProducts()]);
  if (!recipe) notFound();
  return (
    <>
      <AdminHeader title={recipe.title}>
        {recipe.status === "published" && (
          <Button asChild variant="outline">
            <Link href={`/recipes/${recipe.slug}`}>View on site</Link>
          </Button>
        )}
      </AdminHeader>
      <RecipeForm key={recipe.id} recipe={recipe} products={products.map(({ slug, name }) => ({ slug, name }))} />
    </>
  );
}
