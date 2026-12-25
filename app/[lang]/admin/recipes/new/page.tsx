import { AdminHeader } from "@/components/admin/bits";
import { RecipeForm } from "@/components/admin/editor";
import { listProducts } from "@/lib/admin/data";
import { nameOf } from "@/lib/admin/fields";
import { titled } from "@/lib/admin/titled";
import { requireAdmin } from "@/lib/auth";
import { two } from "@/lib/i18n";
import { pageLang } from "@/lib/lang";

export const generateMetadata = titled("دستور تازه", "Add recipe");

export default async function NewRecipePage() {
  const lang = await pageLang();
  await requireAdmin(lang);
  const products = await listProducts();
  return (
    <>
      <AdminHeader title={two(lang)("دستور تازه", "Add recipe")} />
      <RecipeForm products={products.map((p) => ({ slug: p.slug, name: nameOf(lang, p) }))} />
    </>
  );
}
