import { AdminHeader } from "@/components/admin/bits";
import { ProductForm } from "@/components/admin/editor";
import { listCategories } from "@/lib/admin/data";
import { nameOf } from "@/lib/admin/fields";
import { titled } from "@/lib/admin/titled";
import { requireAdmin } from "@/lib/auth";
import { two } from "@/lib/i18n";
import { pageLang } from "@/lib/lang";

export const generateMetadata = titled("محصول تازه", "Add product");

export default async function NewProductPage() {
  const lang = await pageLang();
  await requireAdmin(lang);
  const categories = await listCategories();
  return (
    <>
      <AdminHeader title={two(lang)("محصول تازه", "Add product")} />
      <ProductForm categories={categories.map((c) => ({ id: c.id, name: nameOf(lang, c) }))} />
    </>
  );
}
