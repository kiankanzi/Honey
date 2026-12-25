import { notFound } from "next/navigation";
import { AdminHeader } from "@/components/admin/bits";
import { RecipeForm } from "@/components/admin/editor";
import { Link } from "@/components/store/lang";
import { Button } from "@/components/ui/button";
import { getRecipeForEdit, listProducts } from "@/lib/admin/data";
import { nameOf, titleOf } from "@/lib/admin/fields";
import { titled } from "@/lib/admin/titled";
import { requireAdmin } from "@/lib/auth";
import { two } from "@/lib/i18n";
import { pageLang } from "@/lib/lang";

export const generateMetadata = titled("ویرایش دستور", "Edit recipe");

export default async function EditRecipePage({ params }: PageProps<"/[lang]/admin/recipes/[id]">) {
  const lang = await pageLang();
  await requireAdmin(lang);
  const { id } = await params;
  const [recipe, products] = await Promise.all([getRecipeForEdit(id), listProducts()]);
  if (!recipe) notFound();
  return (
    <>
      <AdminHeader title={titleOf(lang, recipe)}>
        {recipe.status === "published" && (
          <Button asChild variant="outline">
            <Link href={`/recipes/${recipe.slug}`}>{two(lang)("دیدن در سایت", "View on site")}</Link>
          </Button>
        )}
      </AdminHeader>
      <RecipeForm key={recipe.id} recipe={recipe} products={products.map((p) => ({ slug: p.slug, name: nameOf(lang, p) }))} />
    </>
  );
}
