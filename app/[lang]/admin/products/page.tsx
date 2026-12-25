import { DeleteButton, SavedNote } from "@/components/admin/actions";
import { AdminHeader, Nothing, one, Panel, SearchBox, Tag } from "@/components/admin/bits";
import { Link } from "@/components/store/lang";
import { Photo } from "@/components/store/photo";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { deleteProduct } from "@/lib/actions/admin";
import { listProducts } from "@/lib/admin/data";
import { nameOf } from "@/lib/admin/fields";
import { titled } from "@/lib/admin/titled";
import { requireAdmin } from "@/lib/auth";
import { count, money } from "@/lib/format";
import { number, two } from "@/lib/i18n";
import { pageLang } from "@/lib/lang";

export const generateMetadata = titled("محصولات", "Products");

export default async function ProductsPage({ searchParams }: PageProps<"/[lang]/admin/products">) {
  const lang = await pageLang();
  await requireAdmin(lang);
  const t = two(lang);
  const params = await searchParams;
  const q = one(params.q).trim();
  const rows = await listProducts(q);
  return (
    <>
      <SavedNote saved={one(params.saved)} path="/admin/products" message="admin.product.saved" />
      <AdminHeader title={t("محصولات", "Products")} note={count(lang, rows.length, "محصول", "product")}>
        <Button asChild>
          <Link href="/admin/products/new">{t("محصول تازه", "Add product")}</Link>
        </Button>
      </AdminHeader>
      <div className="mb-5">
        <SearchBox lang={lang} action="/admin/products" q={q} label={t("جستجو در محصولات", "Search products")} />
      </div>
      <Panel>
        {rows.length ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="ps-5">{t("محصول", "Product")}</TableHead>
                <TableHead className="max-sm:hidden">{t("وضعیت", "Status")}</TableHead>
                <TableHead className="max-sm:hidden">{t("دسته", "Category")}</TableHead>
                <TableHead className="text-end">{t("قیمت از", "From")}</TableHead>
                <TableHead className="text-end max-sm:hidden">{t("موجودی", "Stock")}</TableHead>
                <TableHead className="pe-3">
                  <span className="sr-only">{t("کارها", "Actions")}</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((p) => {
                const stock = p.variants.reduce((n, v) => n + v.stock, 0);
                const prices = p.variants.flatMap((v) => (v.priceToman ? [v.priceToman] : []));
                const missing = p.variants.length - prices.length;
                const state =
                  p.status === "draft" ? (
                    <Tag tone="off">{t("پنهان", "Hidden")}</Tag>
                  ) : prices.length ? (
                    <Tag tone="go">{t("در فروش", "On sale")}</Tag>
                  ) : (
                    <Tag tone="wait">{t("قیمت ندارد", "Needs a price")}</Tag>
                  );
                return (
                  <TableRow key={p.id}>
                    <TableCell className="ps-5 whitespace-normal sm:min-w-64">
                      <Link href={`/admin/products/${p.id}`} className="flex items-center gap-4 font-medium hover:underline">
                        <span className="relative aspect-4/5 w-10 shrink-0 overflow-hidden rounded-sm bg-muted">
                          <Photo src={p.images[0]?.src ?? ""} alt="" sizes="40px" />
                        </span>
                        <span>
                          {nameOf(lang, p)}
                          {!p.fa && <span className="block font-normal text-amber-ink">{t("متن فارسی ندارد", "No Persian text yet")}</span>}
                          <span className="mt-1 block sm:hidden">{state}</span>
                        </span>
                      </Link>
                    </TableCell>
                    <TableCell className="max-sm:hidden">{state}</TableCell>
                    <TableCell className="max-sm:hidden">{p.category ? nameOf(lang, p.category) : t("هیچ‌کدام", "None")}</TableCell>
                    <TableCell className="text-end tabular-nums max-sm:whitespace-normal">
                      {prices.length ? money(lang, Math.min(...prices)) : <span className="text-amber-ink">{t("تا قیمت نگیرد فروخته نمی‌شود", "Not on sale until it has a price")}</span>}
                      {prices.length > 0 && missing > 0 && (
                        <span className="block text-amber-ink">{t(`${number(lang, missing)} اندازه قیمت ندارد`, missing === 1 ? "1 size has no price" : `${missing} sizes have no price`)}</span>
                      )}
                    </TableCell>
                    <TableCell className={`text-end tabular-nums max-sm:hidden ${stock === 0 ? "font-medium text-destructive" : ""}`}>{number(lang, stock)}</TableCell>
                    <TableCell className="pe-3 text-end">
                      <DeleteButton
                        what={nameOf(lang, p)}
                        detail={t(
                          "با اندازه‌ها، نظرها و علاقه‌مندی‌هایش از فروشگاه می‌رود. سفارش‌های قبلی مشخصاتش را نگه می‌دارند.",
                          "It disappears from the shop, along with its sizes, reviews and wishlist entries. Past orders keep their record of it.",
                        )}
                        action={deleteProduct.bind(null, lang, p.id)}
                      />
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        ) : (
          <Nothing>{q ? t(`محصولی با «${q}» پیدا نشد.`, `No product matches “${q}”.`) : t("هنوز محصولی نیست. اولی را اضافه کنید.", "No products yet. Add the first one.")}</Nothing>
        )}
      </Panel>
    </>
  );
}
