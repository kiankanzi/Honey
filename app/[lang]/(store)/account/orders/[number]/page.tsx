import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { OrderDetail, OrderProgress, statusNote } from "@/components/store/order-detail";
import { Crumbs } from "@/components/store/page-header";
import { ArticleSkeleton } from "@/components/store/skeletons";
import { requireUser } from "@/lib/auth";
import { getOrder } from "@/lib/data/account";
import { two } from "@/lib/i18n";
import { pageLang } from "@/lib/lang";

export async function generateMetadata(): Promise<Metadata> {
  return { title: two(await pageLang())("سفارش", "Order"), robots: { index: false } };
}

export default function AccountOrderPage(props: PageProps<"/[lang]/account/orders/[number]">) {
  return (
    <Suspense fallback={<ArticleSkeleton />}>
      <Order params={props.params} />
    </Suspense>
  );
}

async function Order({ params }: Pick<PageProps<"/[lang]/account/orders/[number]">, "params">) {
  const { number } = await params;
  const lang = await pageLang();
  const t = two(lang);
  const user = await requireUser(lang, `/account/orders/${number}`);
  const order = await getOrder(user.id, number);
  if (!order) notFound();
  return (
    <div className="shell pt-6 pb-16 md:pt-9 md:pb-28">
      <Crumbs trail={[{ href: "/account", label: t("حساب شما", "Your account") }]} current={order.number} />
      <h1 className="mt-8 text-d1">
        {t("سفارش ", "Order ")}
        <bdi>{order.number}</bdi>
      </h1>
      <p className="mt-3 mb-12 max-w-[56ch] text-lg text-muted-foreground md:mb-16">{statusNote[lang][order.status]}</p>
      <OrderProgress lang={lang} status={order.status} />
      <div className="mt-16 md:mt-24">
        <OrderDetail lang={lang} order={order} />
      </div>
    </div>
  );
}
