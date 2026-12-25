import Link from "next/link";
import { Check } from "lucide-react";
import type { OrderView } from "@/lib/data/account";
import { longDate, moneyExact, orderStatusLabel } from "@/lib/format";
import { cn } from "@/lib/utils";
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

const path = [
  { status: "awaiting_payment", label: "Reserved", next: "We’ll email you to arrange payment." },
  { status: "paid", label: "Paid", next: "We’re about to pack it." },
  { status: "packed", label: "Packed", next: "It’s waiting for the courier." },
  { status: "shipped", label: "Shipped", next: "It’s on its way to you." },
  { status: "delivered", label: "Delivered", next: "It has arrived." },
];

/** Where an order is between being reserved and arriving. Follows the status set in the admin area. */
export function OrderProgress({ status }: { status: string }) {
  const at = path.findIndex((p) => p.status === status);
  if (at < 0) return null;
  return (
    <ol aria-label="Progress" className="grid lg:grid-cols-5">
      {path.map((p, i) => {
        const done = i <= at;
        return (
          <li key={p.status} aria-current={i === at ? "step" : undefined} className="relative flex gap-4 pb-6 last:pb-0 lg:block lg:pb-0 lg:pe-6">
            {i < path.length - 1 && (
              <span
                aria-hidden
                className={cn(
                  "absolute start-4 top-9 bottom-0 w-0.5 -translate-x-1/2 lg:start-9 lg:top-4 lg:end-0 lg:bottom-auto lg:h-0.5 lg:w-auto lg:translate-x-0 lg:-translate-y-1/2",
                  i < at ? "bg-primary" : "bg-border",
                )}
              />
            )}
            <span className={cn("relative grid size-8 shrink-0 place-items-center rounded-full border border-input text-sm tabular-nums", done && "border-primary bg-primary text-primary-foreground", i === at && "border-gold bg-gold text-charcoal")}>
              {done ? <Check className="size-4" strokeWidth={2} aria-hidden /> : i + 1}
            </span>
            <div className="lg:mt-3">
              <p className={cn("text-lg leading-8 lg:leading-tight", i === at ? "font-medium" : !done && "text-muted-foreground")}>{p.label}</p>
              {i === at && <p className="mt-0.5 max-w-[24ch] text-[0.9375rem] leading-snug text-muted-foreground">{p.next}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export function OrderDetail({ order }: { order: OrderView }) {
  const a = order.address;
  return (
    <div className="grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,1fr)_24rem]">
      <div>
        <ul className="divide-y border-y">
          {order.items.map((i) => (
            <li key={i.id} className="flex items-center gap-5 py-5">
              <Link href={`/shop/${i.slug}`} className="relative aspect-4/5 w-18 shrink-0 overflow-hidden rounded-[10px_10px_20px_20px] bg-ivory">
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
      <div className="rounded-2xl bg-ivory p-6 md:p-8 lg:self-start">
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
