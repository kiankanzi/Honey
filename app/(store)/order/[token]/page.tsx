import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Jar } from "@/components/store/jar";
import { OrderDetail, OrderProgress, statusNote } from "@/components/store/order-detail";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getOrderByToken } from "@/lib/data/account";
import { cutoutFor } from "@/lib/honey";

export const metadata: Metadata = { title: "Your order", robots: { index: false }, referrer: "no-referrer" };

export default function OrderPage(props: PageProps<"/order/[token]">) {
  return (
    <Suspense
      fallback={
        <div role="status" aria-label="Loading your order" className="shell grid gap-6 py-16">
          <Skeleton className="h-14 max-w-lg rounded-lg" />
          <Skeleton className="h-48 rounded-lg" />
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
  const jars = order.items.filter((i) => cutoutFor(i.slug)).slice(0, 5);
  return (
    <>
      <section
        data-opens="light"
        className="room room-light -mt-(--header-h) overflow-hidden pt-(--header-h)"
        style={{ "--wall": "#f4d98e", "--glow": "#fdf0c6", "--light-x": "72%" } as React.CSSProperties}
      >
        <div className="shell grid items-end gap-x-12 gap-y-8 pt-8 md:pt-12 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
          <div className="pb-2 lg:pb-16">
            <h1 className="max-w-[16ch] text-d1">{waiting ? "Your order is reserved" : "Your order"}</h1>
            <p className="mt-5 text-lg">
              Order <span className="font-medium tabular-nums">{order.number}</span>
            </p>
            <p className="mt-2 max-w-[52ch] text-lg leading-relaxed text-pretty text-muted-foreground">
              {statusNote[order.status]}
              {waiting && " Keep this page’s address or the order number so you can come back to it."}
            </p>
          </div>
          {jars.length > 0 && (
            <ul aria-hidden className="flex items-end justify-center pb-6 lg:pb-10">
              {jars.map((i) => (
                <li key={i.id} className="-mx-[1.5%] w-[34%] max-w-52">
                  <Jar src={cutoutFor(i.slug)!} sizes="13rem" eager />
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
      <div className="shell pt-10 pb-20 md:pt-14 md:pb-28">
        <OrderProgress status={order.status} />
        <h2 className="mt-14 mb-6 text-d3">What&rsquo;s in it</h2>
        <OrderDetail order={order} />
        <div className="mt-10 flex flex-wrap gap-3">
          <Button asChild variant="outline">
            <Link href="/shop">Back to the shop</Link>
          </Button>
          <Button asChild variant="ghost">
            <Link href="/contact">Ask about this order</Link>
          </Button>
        </div>
      </div>
    </>
  );
}
