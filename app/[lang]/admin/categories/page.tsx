import { DeleteButton } from "@/components/admin/actions";
import { AdminHeader, Nothing, Panel } from "@/components/admin/bits";
import { CategoryDialog } from "@/components/admin/category-dialog";
import { deleteCategory } from "@/lib/actions/admin";
import { listCategories } from "@/lib/admin/data";
import { nameOf } from "@/lib/admin/fields";
import { titled } from "@/lib/admin/titled";
import { requireAdmin } from "@/lib/auth";
import { count } from "@/lib/format";
import { pick, two } from "@/lib/i18n";
import { pageLang } from "@/lib/lang";

export const generateMetadata = titled("دسته‌ها", "Categories");

export default async function CategoriesPage() {
  const lang = await pageLang();
  await requireAdmin(lang);
  const t = two(lang);
  const rows = await listCategories();
  return (
    <>
      <AdminHeader title={t("دسته‌ها", "Categories")} note={t("فیلترهای فروشگاه از همین‌ها ساخته می‌شود.", "These are the filters in the shop.")}>
        <CategoryDialog />
      </AdminHeader>
      <Panel>
        {rows.length ? (
          <ul className="divide-y">
            {rows.map(({ count: n, ...c }) => (
              <li key={c.id} className="flex flex-wrap items-center gap-x-6 gap-y-3 px-5 py-4">
                <div className="min-w-48 flex-1">
                  <p className="font-medium">{nameOf(lang, c)}</p>
                  <p className="text-sm text-muted-foreground">{pick(lang, c.fa?.description, c.description) || t("بدون توضیح", "No description")}</p>
                </div>
                <p className="text-sm text-muted-foreground">{count(lang, n, "محصول", "product")}</p>
                <div className="flex gap-1.5">
                  <CategoryDialog category={c} />
                  <DeleteButton what={nameOf(lang, c)} detail={t("فقط دستهٔ خالی حذف می‌شود.", "Only an empty category can be deleted.")} action={deleteCategory.bind(null, lang, c.id)} />
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <Nothing>{t("هنوز دسته‌ای نیست. محصول بدون دسته ثبت نمی‌شود، پس اول یکی بسازید.", "No categories yet. Products need one, so add it first.")}</Nothing>
        )}
      </Panel>
    </>
  );
}
