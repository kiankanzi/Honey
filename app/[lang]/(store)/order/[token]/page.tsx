import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Go } from "@/components/store/heading";
import { Jar } from "@/components/store/jar";
import { Link } from "@/components/store/lang";
import { OrderDetail, OrderProgress, statusNote } from "@/components/store/order-detail";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getOrderByToken } from "@/lib/data/account";
import { cutoutFor } from "@/lib/honey";
import { two } from "@/lib/i18n";
import { pageLang } from "@/lib/lang";

export async function generateMetadata(): Promise<Metadata> {
  return { title: two(await pageLang())("سفارش شما", "Your order"), robots: { index: false }, referrer: "no-referrer" };
}

export default async function OrderPage(props: PageProps<"/[lang]/order/[token]">) {
  const t = two(await pageLang());
  return (
    <Suspense
      fallback={
        <div role="status" aria-label={t("سفارش دارد باز می‌شود", "Loading your order")} className="shell grid gap-3 py-14">
          <Skeleton className="mx-auto h-14 w-full max-w-lg rounded-2xl" />
          <Skeleton className="h-48 rounded-2xl" />
        </div>
      }
    >
      <Order params={props.params} />
    </Suspense>
  );
}

async function Order({ params }: Pick<PageProps<"/[lang]/order/[token]">, "params">) {
  const lang = await pageLang();
  const t = two(lang);
  const order = await getOrderByToken((await params).token);
  if (!order) notFound();
  const waiting = order.status === "awaiting_payment";
  const jars = order.items.flatMap((i) => (cutoutFor(i.slug) ? Array.from({ length: i.qty }, (_, n) => ({ id: `${i.id}-${n}`, src: cutoutFor(i.slug)! })) : [])).slice(0, 5);
  return (
    <div className="shell pt-8 pb-10 md:pt-14 md:pb-16">
      <div className="mx-auto max-w-3xl text-center">
        {jars.length > 0 && (
          <ul aria-hidden className="mb-5 flex items-end justify-center">
            {jars.map((j, i) => (
              <li key={j.id} style={{ "--i": i } as React.CSSProperties} className="rise -mx-1 w-20 md:w-28">
                <Jar src={j.src} sizes="8rem" eager flies={false} />
              </li>
            ))}
          </ul>
        )}
        <h1 className="rise underlined-center text-d1">{waiting ? t("سفارشتان ثبت شد", "Your order is reserved") : t("سفارش شما", "Your order")}</h1>
        <p className="rise mt-5 inline-flex items-center gap-2 rounded-lg border border-edge bg-secondary px-4 py-1.5 [--i:1]">
          {t("شمارهٔ سفارش", "Order")}
          <bdi className="font-extrabold tabular-nums">{order.number}</bdi>
        </p>
        <p className="rise mx-auto mt-3 max-w-[60ch] text-[1.0625rem] text-pretty text-muted-foreground [--i:2]">
          {statusNote[lang][order.status]}
          {waiting && t(" نشانی این صفحه یا شمارهٔ سفارش را نگه دارید تا بتوانید به آن برگردید.", " Keep this page’s address or the order number so you can come back to it.")}
        </p>
      </div>
      <div className="mt-8 md:mt-10">
        <OrderProgress lang={lang} status={order.status} />
      </div>
      <h2 className="mt-9 mb-4 text-d3 md:mt-12">{t("توی بسته", "What’s in it")}</h2>
      <OrderDetail lang={lang} order={order} />
      <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
        <Button asChild size="lg" className="max-sm:w-full">
          <Link href="/shop">
            {t("برگشت به فروشگاه", "Back to the shop")}
            <Go />
          </Link>
        </Button>
        <Link href="/contact" className="textlink py-1.5">
          {t("پرسش دربارهٔ این سفارش", "Ask about this order")}
        </Link>
      </div>
    </div>
  );
}
