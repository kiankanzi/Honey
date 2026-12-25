import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Edge } from "@/components/store/edge";
import { Jar } from "@/components/store/jar";
import { Link } from "@/components/store/lang";
import { OrderDetail, OrderProgress, statusNote } from "@/components/store/order-detail";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getOrderByToken } from "@/lib/data/account";
import { cutoutFor } from "@/lib/honey";
import { two } from "@/lib/i18n";
import { pageLang } from "@/lib/lang";
import { cn } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  return { title: two(await pageLang())("سفارش شما", "Your order"), robots: { index: false }, referrer: "no-referrer" };
}

export default async function OrderPage(props: PageProps<"/[lang]/order/[token]">) {
  const t = two(await pageLang());
  return (
    <Suspense
      fallback={
        <div role="status" aria-label={t("سفارش دارد باز می‌شود", "Loading your order")} className="shell grid gap-6 py-16">
          <Skeleton className="h-14 max-w-lg rounded-2xl" />
          <Skeleton className="h-48 rounded-[2.5rem]" />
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
    <>
      <section
        className="room relative mt-[calc(var(--header-h)*-1)] overflow-hidden bg-[radial-gradient(ellipse_50%_70%_at_28%_60%,var(--glow),transparent)] pt-(--header-h) ltr:bg-[radial-gradient(ellipse_50%_70%_at_72%_60%,var(--glow),transparent)]"
        style={{ "--wall": "#f0c566", "--glow": "#fbe6ab" } as React.CSSProperties}
      >
        <div className={cn("shell grid items-end gap-x-12 gap-y-10 pt-8 pb-[clamp(4rem,9vw,8.5rem)] md:pt-14", jars.length > 0 && "lg:grid-cols-[minmax(0,6fr)_minmax(0,6fr)]")}>
          <div className="lg:pb-6">
            <h1 className="rise max-w-[14ch] text-d1">{waiting ? t("سفارشتان ثبت شد", "Your order is reserved") : t("سفارش شما", "Your order")}</h1>
            <p className="rise mt-4 text-xl [--i:1]">
              {t("شمارهٔ سفارش ", "Order ")}
              <bdi className="font-semibold tabular-nums">{order.number}</bdi>
            </p>
            <p className="rise mt-2 max-w-[52ch] text-lg text-pretty text-muted-foreground [--i:2]">
              {statusNote[lang][order.status]}
              {waiting && t(" نشانی این صفحه یا شمارهٔ سفارش را نگه دارید تا بتوانید به آن برگردید.", " Keep this page’s address or the order number so you can come back to it.")}
            </p>
          </div>
          {jars.length > 0 && (
            <ul aria-hidden className="flex items-end justify-center">
              {jars.map((j, i) => (
                <li key={j.id} style={{ "--i": i + 2 } as React.CSSProperties} className="rise -mx-[1%] w-[32%] max-w-52 min-w-0">
                  <Jar src={j.src} sizes="13rem" eager flies={false} />
                </li>
              ))}
            </ul>
          )}
        </div>
        <Edge shape="swell" className="text-cream" />
      </section>
      <div className="shell pt-10 pb-16 md:pt-14 md:pb-28">
        <OrderProgress lang={lang} status={order.status} />
        <h2 className="mt-16 mb-8 text-d2 md:mt-24">{t("توی بسته", "What’s in it")}</h2>
        <OrderDetail lang={lang} order={order} />
        <div className="mt-12 flex flex-wrap items-center gap-x-7 gap-y-4">
          <Button asChild size="lg">
            <Link href="/shop">{t("برگشت به فروشگاه", "Back to the shop")}</Link>
          </Button>
          <Link href="/contact" className="textlink py-1.5 text-lg">
            {t("پرسش دربارهٔ این سفارش", "Ask about this order")}
          </Link>
        </div>
      </div>
    </>
  );
}
