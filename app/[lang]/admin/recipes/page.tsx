import { DeleteButton, SavedNote } from "@/components/admin/actions";
import { AdminHeader, Nothing, one, Panel, Tag } from "@/components/admin/bits";
import { Link } from "@/components/store/lang";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { deleteRecipe } from "@/lib/actions/admin";
import { listRecipes } from "@/lib/admin/data";
import { titleOf } from "@/lib/admin/fields";
import { titled } from "@/lib/admin/titled";
import { requireAdmin } from "@/lib/auth";
import { recipeCategory } from "@/lib/editorial";
import { count, minutes } from "@/lib/format";
import { two } from "@/lib/i18n";
import { pageLang } from "@/lib/lang";

export const generateMetadata = titled("دستورهای آشپزی", "Recipes");

export default async function RecipesPage({ searchParams }: PageProps<"/[lang]/admin/recipes">) {
  const lang = await pageLang();
  await requireAdmin(lang);
  const t = two(lang);
  const { saved } = await searchParams;
  const rows = await listRecipes();
  const state = (status: string) => (status === "published" ? <Tag tone="go">{t("منتشرشده", "Published")}</Tag> : <Tag tone="off">{t("پیش‌نویس", "Draft")}</Tag>);
  return (
    <>
      <SavedNote saved={one(saved)} path="/admin/recipes" message="admin.recipe.saved" />
      <AdminHeader title={t("دستورهای آشپزی", "Recipes")} note={count(lang, rows.length, "دستور", "recipe")}>
        <Button asChild>
          <Link href="/admin/recipes/new">{t("دستور تازه", "Add recipe")}</Link>
        </Button>
      </AdminHeader>
      <Panel>
        {rows.length ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="ps-5">{t("عنوان", "Title")}</TableHead>
                <TableHead className="max-sm:hidden">{t("وضعیت", "Status")}</TableHead>
                <TableHead className="max-sm:hidden">{t("دسته", "Category")}</TableHead>
                <TableHead>{t("زمان", "Time")}</TableHead>
                <TableHead className="pe-3">
                  <span className="sr-only">{t("کارها", "Actions")}</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="ps-5 whitespace-normal sm:min-w-64">
                    <Link href={`/admin/recipes/${r.id}`} className="font-medium hover:underline">
                      {titleOf(lang, r)}
                    </Link>
                    {r.featured && <span className="block text-muted-foreground">{t("اول از همه دیده می‌شود", "Shown first")}</span>}
                    {!r.fa && <span className="block text-amber-ink">{t("متن فارسی ندارد", "No Persian text yet")}</span>}
                    <span className="mt-1 block sm:hidden">{state(r.status)}</span>
                  </TableCell>
                  <TableCell className="max-sm:hidden">{state(r.status)}</TableCell>
                  <TableCell className="max-sm:hidden">{recipeCategory(lang, r.category)}</TableCell>
                  <TableCell>{minutes(lang, r.prepMinutes + r.cookMinutes)}</TableCell>
                  <TableCell className="pe-3 text-end">
                    <DeleteButton
                      what={titleOf(lang, r)}
                      detail={t(
                        "برای همیشه از سایت می‌رود. اگر فقط می‌خواهید مدتی دیده نشود، پیش‌نویسش کنید.",
                        "It's removed from the site for good. To take it down for a while, change it to a draft instead.",
                      )}
                      action={deleteRecipe.bind(null, lang, r.id)}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <Nothing>{t("هنوز چیزی اینجا نیست.", "Nothing here yet.")}</Nothing>
        )}
      </Panel>
    </>
  );
}
