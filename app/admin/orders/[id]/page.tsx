import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminHeader, orderTone, Panel, Tag } from "@/components/admin/bits";
import { OrderStatusForm } from "@/components/admin/order-status";
import { Totals } from "@/components/store/checkout-form";
import { Photo } from "@/components/store/photo";
import { getOrderForAdmin } from "@/lib/admin/data";
import { requireAdmin } from "@/lib/auth";
import { longDate, moneyExact, orderStatusLabel } from "@/lib/format";

export const metadata: Metadata = { title: "Order" };

export default async function AdminOrderPage({ params }: PageProps<"/admin/orders/[id]">) {
  await requireAdmin();
  const order = await getOrderForAdmin((await params).id);
  if (!order) notFound();
  const a = order.address;
  return (
    <>
      <AdminHeader title={order.number} note={`Placed ${longDate(order.createdAt)}`}>
        <Tag tone={orderTone(order.status)}>{orderStatusLabel[order.status]}</Tag>
      </AdminHeader>
      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <Panel title="Items">
          <ul className="divide-y">
            {order.items.map((i) => (
              <li key={i.id} className="flex items-center gap-4 px-5 py-4">
                <span className="relative aspect-4/5 w-12 shrink-0 overflow-hidden rounded-sm bg-ivory">
                  <Photo src={i.image} alt="" sizes="48px" />
                </span>
                <div className="flex-1">
                  <p className="font-medium">{i.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {i.label}, {i.qty} × {moneyExact(i.priceCents)}
                  </p>
                </div>
                <p className="tabular-nums">{moneyExact(i.priceCents * i.qty)}</p>
              </li>
            ))}
          </ul>
          <div className="px-5 pb-5 sm:ms-auto sm:max-w-xs">
            <Totals subtotal={order.subtotalCents} shipping={order.shippingCents} total={order.totalCents} className="mt-0" />
          </div>
        </Panel>
        <div className="grid grid-cols-1 gap-6">
          <Panel title="Status">
            <div className="p-5">
              <OrderStatusForm key={order.status} id={order.id} status={order.status} />
            </div>
          </Panel>
          <Panel title="Customer">
            <dl className="grid gap-4 p-5 text-[0.9375rem]">
              <div>
                <dt className="text-sm text-muted-foreground">Contact</dt>
                <dd>{order.name}</dd>
                <dd className="break-words">
                  <a href={`mailto:${order.email}`} className="textlink">
                    {order.email}
                  </a>
                </dd>
                {order.phone && <dd>{order.phone}</dd>}
                <dd className="text-sm text-muted-foreground">{order.userId ? "Has an account" : "Ordered as a guest"}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted-foreground">{order.shippingMethod === "express" ? "Express" : "Standard"} shipping to</dt>
                <dd>
                  {a.line1}
                  {a.line2 && `, ${a.line2}`}
                  <br />
                  {a.city}, {a.region} {a.postcode}
                  <br />
                  {a.country}
                </dd>
              </div>
              {order.note && (
                <div>
                  <dt className="text-sm text-muted-foreground">Note for the parcel</dt>
                  <dd className="whitespace-pre-wrap">{order.note}</dd>
                </div>
              )}
            </dl>
          </Panel>
        </div>
      </div>
    </>
  );
}
