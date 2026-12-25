import { AdminHeader, Nothing, orderTone, Panel, Tag } from "@/components/admin/bits";
import { Link } from "@/components/store/lang";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getOverview, LOW_STOCK } from "@/lib/admin/data";
import { nameOf, sizeOf } from "@/lib/admin/fields";
import { titled } from "@/lib/admin/titled";
import { requireAdmin } from "@/lib/auth";
import { count, money, orderMoney, orderStatusLabel, shortDate } from "@/lib/format";
import { number, two } from "@/lib/i18n";
import { pageLang } from "@/lib/lang";

export const generateMetadata = titled("نمای کلی", "Overview");

export default async function AdminHome() {
  const lang = await pageLang();
  await requireAdmin(lang);
  const t = two(lang);
  const o = await getOverview();
  const todo = [
    { n: o.awaiting, fa: "سفارش در انتظار پرداخت", one: "order awaiting payment", many: "orders awaiting payment", href: "/admin/orders?status=awaiting_payment" },
    { n: o.toPack, fa: "سفارش پرداخت‌شده برای بسته‌بندی", one: "paid order to pack", many: "paid orders to pack", href: "/admin/orders?status=paid" },
    { n: o.toShip, fa: "سفارش بسته‌بندی‌شده برای ارسال", one: "packed order to ship", many: "packed orders to ship", href: "/admin/orders?status=packed" },
    { n: o.pendingReviews, fa: "نظر برای بررسی", one: "review to check", many: "reviews to check", href: "/admin/reviews" },
    { n: o.unread, fa: "پیام تازه", one: "new message", many: "new messages", href: "/admin/messages" },
  ].filter((x) => x.n > 0);

  return (
    <>
      <AdminHeader title={t("نمای کلی", "Overview")} />
      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="grid grid-cols-1 gap-6">
          <Panel title={t("در انتظار شما", "Waiting for you")}>
            {todo.length ? (
              <ul className="divide-y">
                {todo.map((x) => (
                  <li key={x.href}>
                    <Link href={x.href} className="flex items-baseline gap-4 px-5 py-3.5 transition-colors hover:bg-muted">
                      <span className="w-8 text-end text-xl font-medium tabular-nums">{number(lang, x.n)}</span>
                      {t(x.fa, x.n === 1 ? x.one : x.many)}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <Nothing>{t("الان کاری نمانده.", "Nothing needs doing right now.")}</Nothing>
            )}
          </Panel>
          <Panel
            title={t("تازه‌ترین سفارش‌ها", "Latest orders")}
            action={
              <Link href="/admin/orders" className="textlink text-sm">
                {t("همهٔ سفارش‌ها", "All orders")}
              </Link>
            }
          >
            {o.recent.length ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="ps-5">{t("سفارش", "Order")}</TableHead>
                    <TableHead>{t("مشتری", "Customer")}</TableHead>
                    <TableHead className="max-sm:hidden">{t("وضعیت", "Status")}</TableHead>
                    <TableHead className="pe-5 text-end">{t("جمع", "Total")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {o.recent.map((r) => (
                    <TableRow key={r.id}>
                      <TableCell className="ps-5">
                        <Link href={`/admin/orders/${r.id}`} className="font-medium tabular-nums hover:underline">
                          <bdi>{r.number}</bdi>
                        </Link>
                        <span className="block text-muted-foreground">{shortDate(lang, r.createdAt)}</span>
                      </TableCell>
                      <TableCell className="max-sm:whitespace-normal">
                        {r.name}
                        <span className="mt-1 block sm:hidden">
                          <Tag tone={orderTone(r.status)}>{orderStatusLabel[lang][r.status]}</Tag>
                        </span>
                      </TableCell>
                      <TableCell className="max-sm:hidden">
                        <Tag tone={orderTone(r.status)}>{orderStatusLabel[lang][r.status]}</Tag>
                      </TableCell>
                      <TableCell className="pe-5 text-end tabular-nums">{orderMoney(lang, r.total, r.currency)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <Nothing>{t("هنوز سفارشی نیامده. به محض ثبت، اینجا دیده می‌شود.", "No orders yet. They’ll appear here as they come in.")}</Nothing>
            )}
          </Panel>
        </div>
        <div className="grid grid-cols-1 gap-6">
          <Panel title={t("فروش پرداخت‌شده در ۳۰ روز گذشته", "Paid sales, last 30 days")}>
            <div className="grid gap-4 px-5 py-5">
              {o.sales.length ? (
                o.sales.map((s) => (
                  <div key={s.currency}>
                    <p className="heading text-3xl tabular-nums">{orderMoney(lang, s.amount, s.currency)}</p>
                    <p className="mt-1 text-muted-foreground">{t(`از ${count(lang, s.n, "سفارش", "order")} پرداخت‌شده`, `From ${count(lang, s.n, "سفارش", "order")} marked as paid`)}</p>
                  </div>
                ))
              ) : (
                <div>
                  <p className="heading text-3xl tabular-nums">{money(lang, 0)}</p>
                  <p className="mt-1 text-muted-foreground">{t("سفارشی پرداخت نشده است", "No order marked as paid")}</p>
                </div>
              )}
            </div>
          </Panel>
          <Panel
            title={t("رو به اتمام", "Low stock")}
            action={
              <Link href="/admin/inventory" className="textlink text-sm">
                {t("موجودی", "Inventory")}
              </Link>
            }
          >
            {o.low.length ? (
              <ul className="divide-y">
                {o.low.map((v) => (
                  <li key={v.id} className="flex items-baseline justify-between gap-4 px-5 py-3">
                    <span>
                      <Link href={`/admin/products/${v.productId}`} className="hover:underline">
                        {nameOf(lang, v)}
                      </Link>
                      <span className="text-muted-foreground">
                        {t("،", ",")} {sizeOf(lang, v)}
                      </span>
                    </span>
                    <span className={v.stock === 0 ? "font-medium whitespace-nowrap text-destructive" : "whitespace-nowrap tabular-nums"}>
                      {v.stock === 0 ? t("تمام شده", "Sold out") : t(`${number(lang, v.stock)} مانده`, `${v.stock} left`)}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <Nothing>{t(`از هر اندازه بیشتر از ${number(lang, LOW_STOCK)} تا مانده.`, `Every size has more than ${LOW_STOCK} left.`)}</Nothing>
            )}
          </Panel>
        </div>
      </div>
    </>
  );
}
