import { Check } from "lucide-react";
import type { OrderView } from "@/lib/data/account";
import { longDate, orderMoney, orderStatusLabel } from "@/lib/format";
import { digits, number, two, type Both, type Lang } from "@/lib/i18n";
import { provinceName } from "@/lib/iran";
import { shippingOptions, defaultSettings } from "@/lib/settings";
import { cn } from "@/lib/utils";
import { Thumb, Totals } from "./checkout-form";
import { Link } from "./lang";

export const statusNote: Both<Record<string, string>> = {
  fa: {
    awaiting_payment: "کالاها برایتان کنار گذاشته شده و پولی کم نشده است. برای هماهنگی پرداخت با شما تماس می‌گیریم.",
    paid: "پرداخت رسید. قدم بعدی بسته‌بندی است.",
    packed: "بسته‌بندی شده و منتظر پیک است.",
    shipped: "در راه است.",
    delivered: "به دستتان رسیده است.",
    cancelled: "این سفارش لغو شده و دیگر کاری روی آن انجام نمی‌شود.",
  },
  en: {
    awaiting_payment: "Your items are reserved and nothing has been charged. We’ll be in touch to arrange payment.",
    paid: "Payment received. We’ll pack your order next.",
    packed: "Packed and waiting for the courier.",
    shipped: "On its way to you.",
    delivered: "Delivered.",
    cancelled: "This order was cancelled. Nothing more will happen with it.",
  },
};

const path: { status: string; label: Both; next: Both }[] = [
  { status: "awaiting_payment", label: { fa: "ثبت شد", en: "Reserved" }, next: { fa: "برای پرداخت تماس می‌گیریم.", en: "We’ll get in touch to arrange payment." } },
  { status: "paid", label: { fa: "پرداخت شد", en: "Paid" }, next: { fa: "داریم می‌رویم سراغ بسته‌بندی.", en: "We’re about to pack it." } },
  { status: "packed", label: { fa: "بسته شد", en: "Packed" }, next: { fa: "منتظر پیک است.", en: "It’s waiting for the courier." } },
  { status: "shipped", label: { fa: "فرستاده شد", en: "Shipped" }, next: { fa: "در راه خانهٔ شماست.", en: "It’s on its way to you." } },
  { status: "delivered", label: { fa: "رسید", en: "Delivered" }, next: { fa: "به دستتان رسیده.", en: "It has arrived." } },
];

/** Where an order is between being reserved and arriving: five circles on one line. Follows the status set in the admin area. */
export function OrderProgress({ lang, status }: { lang: Lang; status: string }) {
  const at = path.findIndex((p) => p.status === status);
  if (at < 0) return null;
  return (
    <ol aria-label={two(lang)("سفارش تا کجا آمده", "Progress")} className="panel grid p-5 shadow-floating! lg:grid-cols-5 lg:p-8">
      {path.map((p, i) => {
        const done = i <= at;
        return (
          <li key={p.status} aria-current={i === at ? "step" : undefined} className="relative flex gap-4 pb-6 last:pb-0 lg:block lg:pb-0 lg:text-center">
            {i < path.length - 1 && (
              <span aria-hidden className={cn("absolute start-5 top-5 h-full w-0.5 -translate-x-1/2 rtl:translate-x-1/2 lg:start-1/2 lg:h-0.5 lg:w-full lg:translate-x-0!", i < at ? "bg-primary" : "bg-edge")} />
            )}
            <span
              aria-hidden
              className={cn(
                "relative grid size-10 shrink-0 place-items-center rounded-full border bg-card font-extrabold text-muted-foreground lg:mx-auto",
                done && "border-primary bg-primary text-foreground",
                i === at && "shadow-[0_0_0_5px_#ffe9b8]",
              )}
            >
              {done ? <Check className="size-5" strokeWidth={2.5} /> : number(lang, i + 1)}
            </span>
            <div className="lg:mt-3">
              <p className={cn("font-bold max-lg:leading-10", !done && "text-muted-foreground")}>{p.label[lang]}</p>
              {i === at && <p className="mx-auto max-w-[24ch] text-[0.9375rem] text-pretty text-muted-foreground max-lg:mx-0 max-lg:-mt-1">{p.next[lang]}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export function OrderDetail({ lang, order }: { lang: Lang; order: OrderView }) {
  const t = two(lang);
  const a = order.address;
  const method = shippingOptions(defaultSettings, 0).find((o) => o.id === order.shippingMethod);
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-3 lg:grid-cols-[minmax(0,1fr)_25rem] lg:gap-5">
      <div>
        <ul className="panel px-4 md:px-6">
          {order.items.map((i) => (
            <li key={i.id} className="flex items-center gap-4 py-4 not-last:border-b md:gap-5">
              <Link href={`/shop/${i.slug}`} tabIndex={-1} aria-hidden>
                <Thumb slug={i.slug} image={i.image} className="w-20 md:w-24" />
              </Link>
              <div className="min-w-0 flex-1">
                <Link href={`/shop/${i.slug}`} className="font-bold underline-offset-4 hover:underline">
                  {i.name}
                </Link>
                <p className="mt-0.5 text-[0.9375rem] text-muted-foreground">
                  <bdi>{i.label}</bdi>
                  {i.qty > 1 && t(`، ${number(lang, i.qty)} تا`, `, ${i.qty} of them`)}
                </p>
              </div>
              <p className="font-bold tabular-nums">{orderMoney(lang, i.price * i.qty, order.currency)}</p>
            </li>
          ))}
        </ul>
        {order.note && (
          <p className="mt-3 rounded-2xl bg-secondary px-5 py-4 lg:mt-5">
            <span className="block text-[0.9375rem] text-muted-foreground">{t("یادداشت شما", "Your note")}</span>
            <span dir="auto" className="block whitespace-pre-line">
              {order.note}
            </span>
          </p>
        )}
      </div>
      <div className="panel p-5 md:p-6">
        <Totals subtotal={order.subtotal} shipping={order.shipping} total={order.total} currency={order.currency} />
        <dl className="mt-5 grid gap-3.5 border-t pt-5">
          <Fact name={t("وضعیت", "Status")}>{orderStatusLabel[lang][order.status]}</Fact>
          <Fact name={t("تاریخ ثبت", "Placed")}>{longDate(lang, order.createdAt)}</Fact>
          <Fact name={t("راه تماس", "Contact")}>
            <bdi className="break-words">{order.email}</bdi>
            {order.phone && (
              <bdi dir="ltr" className="block w-fit">
                {digits(lang, order.phone)}
              </bdi>
            )}
          </Fact>
          <Fact name={method ? `${method.label[lang]}${t(" به", " to")}` : t("ارسال به", "Shipping to")}>
            <address dir="auto" className="not-italic">
              {order.name}
              <br />
              {provinceName(lang, a.region)}
              {t("، ", ", ")}
              {a.city}
              <br />
              {a.line1}
              {a.line2 && `${t("، ", ", ")}${a.line2}`}
              <br />
              {t(`کد پستی ${digits(lang, a.postcode)}`, `Postal code ${a.postcode}`)}
            </address>
          </Fact>
        </dl>
      </div>
    </div>
  );
}

function Fact({ name, children }: { name: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-sm text-muted-foreground">{name}</dt>
      <dd className="font-semibold">{children}</dd>
    </div>
  );
}
