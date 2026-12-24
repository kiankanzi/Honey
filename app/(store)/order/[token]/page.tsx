import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { OrderDetail, statusNote } from "@/components/store/order-detail";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getOrderByToken } from "@/lib/data/account";

export const metadata: Metadata = { title: "Your order", robots: { index: false }, referrer: "no-referrer" };

export default function OrderPage(props: PageProps<"/order/[token]">) {
  return (
    <Suspense
      fallback={
        <div role="status" aria-label="Loading your order" className="shell grid gap-6 py-16">
          <Skeleton className="h-14 max-w-lg rounded-sm" />
          <Skeleton className="h-48 rounded-sm" />
        </div>
      }
    >
      <Order params={props.params} />
    </Suspense>
  );
}

async function Order({ params }: Pick<PageProps<"/order/[token]">, "params">) {
  const order = await getOrderByToken((await params).token);
  if (!order) notFound();
  const waiting = order.status === "awaiting_payment";
  return (
    <div className="shell pt-10 pb-20 md:pt-16 md:pb-28">
      <h1 className="max-w-[20ch] text-d2">{waiting ? "Your order is reserved" : "Your order"}</h1>
      <p className="mt-4 text-lg">
        Order <span className="font-medium tabular-nums">{order.number}</span>
      </p>
      <p className="mt-2 max-w-[60ch] text-lg text-muted-foreground">
        {statusNote[order.status]}
        {waiting && " Keep this page's address or the order number so you can come back to it."}
      </p>
      <div className="mt-10">
        <OrderDetail order={order} />
      </div>
      <div className="mt-10 flex flex-wrap gap-3">
        <Button asChild variant="outline">
          <Link href="/shop">Back to the shop</Link>
        </Button>
        <Button asChild variant="ghost">
          <Link href="/contact">Ask about this order</Link>
        </Button>
      </div>
    </div>
  );
}
