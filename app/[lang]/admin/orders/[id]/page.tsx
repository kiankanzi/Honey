import { notFound } from "next/navigation";
import { AdminHeader, Latin, orderTone, Panel, Phone, Tag } from "@/components/admin/bits";
import { OrderStatusForm } from "@/components/admin/order-status";
import { Photo } from "@/components/store/photo";
import { getOrderForAdmin } from "@/lib/admin/data";
import { sizeOf } from "@/lib/admin/fields";
import { titled } from "@/lib/admin/titled";
import { requireAdmin } from "@/lib/auth";
import { longDate, orderMoney, orderStatusLabel } from "@/lib/format";
import { digits, number, two } from "@/lib/i18n";
import { provinceName } from "@/lib/iran";
import { pageLang } from "@/lib/lang";

export const generateMetadata = titled("سفارش", "Order");

export default async function AdminOrderPage({ params }: PageProps<"/[lang]/admin/orders/[id]">) {
  const lang = await pageLang();
  await requireAdmin(lang);
  const t = two(lang);
  const order = await getOrderForAdmin((await params).id);
  if (!order) notFound();
  const a = order.address;
  const cost = (amount: number) => orderMoney(lang, amount, order.currency);
  const comma = t("، ", ", ");
  return (
    <>
      <AdminHeader title={order.number} note={t(`ثبت در ${longDate(lang, order.createdAt)}`, `Placed ${longDate(lang, order.createdAt)}`)}>
        <Tag tone={orderTone(order.status)}>{orderStatusLabel[lang][order.status]}</Tag>
      </AdminHeader>
      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <Panel title={t("اقلام", "Items")}>
          <ul className="divide-y">
            {order.items.map((i) => (
              <li key={i.id} className="flex items-center gap-4 px-5 py-4">
                <span className="relative aspect-4/5 w-12 shrink-0 overflow-hidden rounded-sm bg-muted">
                  <Photo src={i.image} alt="" sizes="48px" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{i.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {sizeOf(lang, { label: i.label, labelFa: null })}
                    {comma}
                    {number(lang, i.qty)} × {cost(i.price)}
                  </p>
                </div>
                <p className="whitespace-nowrap tabular-nums">{cost(i.price * i.qty)}</p>
              </li>
            ))}
          </ul>
          <dl className="grid grid-cols-[1fr_auto] gap-x-8 gap-y-2 border-t px-5 py-5 tabular-nums">
            <dt className="text-muted-foreground">{t("جمع اقلام", "Subtotal")}</dt>
            <dd className="text-end">{cost(order.subtotal)}</dd>
            <dt className="text-muted-foreground">{t("ارسال", "Shipping")}</dt>
            <dd className="text-end">{order.shipping ? cost(order.shipping) : t("رایگان", "Free")}</dd>
            <dt className="pt-2 text-lg font-medium">{t("جمع کل", "Total")}</dt>
            <dd className="pt-2 text-end text-lg font-medium">{cost(order.total)}</dd>
          </dl>
        </Panel>
        <div className="grid grid-cols-1 gap-6">
          <Panel title={t("وضعیت", "Status")}>
            <div className="p-5">
              <OrderStatusForm key={order.status} id={order.id} status={order.status} />
            </div>
          </Panel>
          <Panel title={t("مشتری", "Customer")}>
            <dl className="grid gap-4 p-5 text-[0.9375rem]">
              <div>
                <dt className="text-sm text-muted-foreground">{t("راه تماس", "Contact")}</dt>
                <dd>{order.name}</dd>
                <dd>
                  <a href={`mailto:${order.email}`} className="textlink">
                    <Latin className="break-all">{order.email}</Latin>
                  </a>
                </dd>
                {order.phone && (
                  <dd>
                    <Phone lang={lang}>{order.phone}</Phone>
                  </dd>
                )}
                <dd className="text-sm text-muted-foreground">{order.userId ? t("حساب دارد", "Has an account") : t("مهمان سفارش داده", "Ordered as a guest")}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted-foreground">
                  {order.shippingMethod === "express" ? t("ارسال سریع به", "Express shipping to") : t("ارسال معمولی به", "Standard shipping to")}
                </dt>
                <dd>
                  <address className="not-italic">
                    {[a.line1, a.line2].filter(Boolean).join(comma)}
                    <br />
                    {a.city}
                    {comma}
                    {provinceName(lang, a.region)}
                    <br />
                    {t("کد پستی", "Postal code")} <Latin>{digits(lang, a.postcode)}</Latin>
                    <br />
                    {a.country === "Iran" ? t("ایران", "Iran") : a.country}
                  </address>
                </dd>
              </div>
              {order.note && (
                <div>
                  <dt className="text-sm text-muted-foreground">{t("یادداشت برای بسته", "Note for the parcel")}</dt>
                  <dd className="break-words whitespace-pre-wrap">{order.note}</dd>
                </div>
              )}
            </dl>
          </Panel>
        </div>
      </div>
    </>
  );
}
