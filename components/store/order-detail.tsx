import Link from "next/link";
import type { OrderView } from "@/lib/data/account";
import { longDate, moneyExact, orderStatusLabel } from "@/lib/format";
import { Totals } from "./checkout-form";
import { Photo } from "./photo";

export const statusNote: Record<string, string> = {
  awaiting_payment: "Your items are reserved and nothing has been charged. We'll be in touch to arrange payment.",
  paid: "Payment received. We'll pack your order next.",
  packed: "Packed and waiting for the courier.",
  shipped: "On its way to you.",
  delivered: "Delivered.",
  cancelled: "This order was cancelled. Nothing more will happen with it.",
};

export function OrderDetail({ order }: { order: OrderView }) {
  const a = order.address;
  return (
    <div className="grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,1fr)_24rem]">
      <div>
        <ul className="divide-y border-y">
          {order.items.map((i) => (
            <li key={i.id} className="flex items-center gap-5 py-5">
              <Link href={`/shop/${i.slug}`} className="relative aspect-4/5 w-18 shrink-0 overflow-hidden rounded-sm bg-ivory">
                <Photo src={i.image} alt="" sizes="72px" />
              </Link>
              <div className="flex-1">
                <Link href={`/shop/${i.slug}`} className="font-medium hover:underline">
                  {i.name}
                </Link>
                <p className="text-sm text-muted-foreground">
                  {i.label}, {i.qty} × {moneyExact(i.priceCents)}
                </p>
              </div>
              <p className="tabular-nums">{moneyExact(i.priceCents * i.qty)}</p>
            </li>
          ))}
        </ul>
        {order.note && (
          <p className="mt-6 max-w-[60ch]">
            <span className="font-medium">Your note:</span> {order.note}
          </p>
        )}
      </div>
      <div className="rounded-lg bg-ivory p-6 md:p-8 lg:self-start">
        <dl className="grid gap-4 text-[0.9375rem]">
          <div>
            <dt className="text-muted-foreground">Status</dt>
            <dd className="font-medium">{orderStatusLabel[order.status]}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Placed</dt>
            <dd>{longDate(order.createdAt)}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Contact</dt>
            <dd className="break-words">
              {order.email}
              {order.phone && <span className="block">{order.phone}</span>}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">
              {order.shippingMethod === "express" ? "Express shipping to" : "Standard shipping to"}
            </dt>
            <dd>
              <address className="not-italic">
                {order.name}
                <br />
                {a.line1}
                {a.line2 && `, ${a.line2}`}
                <br />
                {a.city}, {a.region} {a.postcode}
                <br />
                {a.country}
              </address>
            </dd>
          </div>
        </dl>
        <Totals subtotal={order.subtotalCents} shipping={order.shippingCents} total={order.totalCents} />
      </div>
    </div>
  );
}
