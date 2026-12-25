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
    <div className="shell pt-5 pb-10 md:pt-8 md:pb-16">
      <Crumbs trail={[{ href: "/account", label: t("حساب شما", "Your account") }]} current={order.number} />
      <h1 className="underlined mt-5 text-d1">
        {t("سفارش ", "Order ")}
        <bdi>{order.number}</bdi>
      </h1>
      <p className="mt-4 mb-7 max-w-[56ch] text-[1.0625rem] text-muted-foreground md:mb-9">{statusNote[lang][order.status]}</p>
      <OrderProgress lang={lang} status={order.status} />
      <div className="mt-3 lg:mt-5">
        <OrderDetail lang={lang} order={order} />
      </div>
    </div>
  );
}
