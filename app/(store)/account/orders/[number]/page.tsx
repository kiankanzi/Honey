import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { OrderDetail, OrderProgress, statusNote } from "@/components/store/order-detail";
import { Crumbs } from "@/components/store/page-header";
import { ArticleSkeleton } from "@/components/store/skeletons";
import { requireUser } from "@/lib/auth";
import { getOrder } from "@/lib/data/account";

export const metadata: Metadata = { title: "Order", robots: { index: false } };

export default function AccountOrderPage(props: PageProps<"/account/orders/[number]">) {
  return (
    <Suspense fallback={<ArticleSkeleton />}>
      <Order params={props.params} />
    </Suspense>
  );
}

async function Order({ params }: Pick<PageProps<"/account/orders/[number]">, "params">) {
  const { number } = await params;
  const user = await requireUser(`/account/orders/${number}`);
  const order = await getOrder(user.id, number);
  if (!order) notFound();
  return (
    <div className="shell pt-5 pb-20 md:pt-7 md:pb-28">
      <Crumbs trail={[{ href: "/account", label: "Your account" }]} current={order.number} />
      <h1 className="mt-8 text-d2">Order {order.number}</h1>
      <p className="mt-3 mb-10 max-w-[56ch] text-lg text-muted-foreground">{statusNote[order.status]}</p>
      <OrderProgress status={order.status} />
      <div className="mt-12">
        <OrderDetail order={order} />
      </div>
    </div>
  );
}
