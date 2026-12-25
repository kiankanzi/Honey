import { notFound } from "next/navigation";
import { AdminHeader } from "@/components/admin/bits";
import { ProductForm } from "@/components/admin/editor";
import { Link } from "@/components/store/lang";
import { Button } from "@/components/ui/button";
import { getProductForEdit, listCategories } from "@/lib/admin/data";
import { nameOf } from "@/lib/admin/fields";
import { titled } from "@/lib/admin/titled";
import { requireAdmin } from "@/lib/auth";
import { two } from "@/lib/i18n";
import { pageLang } from "@/lib/lang";

export const generateMetadata = titled("ویرایش محصول", "Edit product");

export default async function EditProductPage({ params }: PageProps<"/[lang]/admin/products/[id]">) {
  const lang = await pageLang();
  await requireAdmin(lang);
  const t = two(lang);
  const { id } = await params;
  const [product, categories] = await Promise.all([getProductForEdit(id), listCategories()]);
  if (!product) notFound();
  const priced = product.variants.some((v) => v.priceToman);
  return (
    <>
      <AdminHeader title={nameOf(lang, product)} note={priced ? undefined : t("تا یک اندازه قیمت نداشته باشد در فروشگاه نیست.", "Not on sale until one of its sizes has a price.")}>
        {product.status === "active" && priced && (
          <Button asChild variant="outline">
            <Link href={`/shop/${product.slug}`}>{t("دیدن در فروشگاه", "View in shop")}</Link>
          </Button>
        )}
      </AdminHeader>
      <ProductForm key={product.id} product={product} categories={categories.map((c) => ({ id: c.id, name: nameOf(lang, c) }))} />
    </>
  );
}
