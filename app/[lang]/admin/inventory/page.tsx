import { AdminHeader, Latin, Nothing, Panel, Tag } from "@/components/admin/bits";
import { StockForm, StockInput } from "@/components/admin/editor";
import { Link } from "@/components/store/lang";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { listInventory, LOW_STOCK } from "@/lib/admin/data";
import { nameOf, sizeOf } from "@/lib/admin/fields";
import { titled } from "@/lib/admin/titled";
import { requireAdmin } from "@/lib/auth";
import { two } from "@/lib/i18n";
import { pageLang } from "@/lib/lang";

export const generateMetadata = titled("موجودی", "Inventory");

export default async function InventoryPage() {
  const lang = await pageLang();
  await requireAdmin(lang);
  const t = two(lang);
  const rows = await listInventory();
  const state = (v: (typeof rows)[number]) => {
    if (v.status === "draft") return <Tag tone="off">{t("پنهان", "Hidden")}</Tag>;
    if (!v.price) return <Tag tone="wait">{t("قیمت ندارد", "Needs a price")}</Tag>;
    if (v.stock === 0) return <Tag tone="wait">{t("تمام شده", "Sold out")}</Tag>;
    return v.stock <= LOW_STOCK ? <Tag tone="wait">{t("رو به اتمام", "Low")}</Tag> : <Tag tone="go">{t("موجود", "In stock")}</Tag>;
  };
  return (
    <>
      <AdminHeader title={t("موجودی", "Inventory")} note={t("هر سفارش خودش از موجودی کم می‌کند و لغو سفارش آن را برمی‌گرداند.", "Orders take stock off by themselves. Cancelling one puts it back.")} />
      {rows.length ? (
        <StockForm>
          <Panel>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="ps-5">{t("محصول", "Product")}</TableHead>
                  <TableHead>{t("اندازه", "Size")}</TableHead>
                  <TableHead className="max-sm:hidden">{t("کد انبار", "SKU")}</TableHead>
                  <TableHead className="max-sm:hidden">{t("وضعیت", "State")}</TableHead>
                  <TableHead className="w-32 pe-5 max-sm:w-24">{t("تعداد", "In stock")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((v) => (
                  <TableRow key={v.id}>
                    <TableCell className="ps-5 whitespace-normal">
                      <Link href={`/admin/products/${v.productId}`} className="font-medium hover:underline">
                        {nameOf(lang, v)}
                      </Link>
                    </TableCell>
                    <TableCell>{sizeOf(lang, v)}</TableCell>
                    <TableCell className="text-muted-foreground max-sm:hidden">
                      <Latin>{v.sku}</Latin>
                    </TableCell>
                    <TableCell className="max-sm:hidden">{state(v)}</TableCell>
                    <TableCell className="pe-5">
                      <StockInput
                        id={v.id}
                        stock={v.stock}
                        label={t(`موجودی ${nameOf(lang, v)}، ${sizeOf(lang, v)}`, `Stock of ${nameOf(lang, v)}, ${sizeOf(lang, v)}`)}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Panel>
        </StockForm>
      ) : (
        <Panel>
          <Nothing>{t("هنوز محصولی نیست.", "No products yet.")}</Nothing>
        </Panel>
      )}
    </>
  );
}
