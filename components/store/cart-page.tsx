"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { subtotalOf } from "@/lib/cart";
import { money, moneyExact } from "@/lib/format";
import { shippingOptions, type Settings } from "@/lib/settings";
import { CartLines } from "./cart-lines";
import { Empty } from "./page-header";
import { LivePrice } from "./price";
import { useFreshCart } from "./use-fresh-cart";

export function CartPage({ settings }: { settings: Settings }) {
  const { lines, notes, ready } = useFreshCart();
  if (!ready && !lines.length)
    return (
      <div role="status" aria-label="Loading your cart" className="shell grid gap-6 pb-28">
        <Skeleton className="h-28 rounded-sm" />
        <Skeleton className="h-28 rounded-sm" />
      </div>
    );
  if (!lines.length)
    return (
      <div className="shell pb-16">
        <Notes notes={notes} />
        <Empty
          title="Nothing in here yet"
          action={
            <>
              <Button asChild size="lg">
                <Link href="/shop">Shop all products</Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/gift-sets">See gift sets</Link>
              </Button>
            </>
          }
        >
          If you don&rsquo;t know where to start, the wildflower jar is the one we use every day.
        </Empty>
      </div>
    );

  const subtotal = subtotalOf(lines);
  const standard = shippingOptions(settings, subtotal)[0];
  const missing = settings.freeOverCents - subtotal;
  return (
    <div className="shell grid gap-x-16 gap-y-10 pb-20 md:pb-28 lg:grid-cols-[minmax(0,1fr)_24rem]">
      <div>
        <Notes notes={notes} />
        <div className="border-y py-6">
          <CartLines lines={lines} />
        </div>
        <Link href="/shop" className="textlink mt-6 inline-block">
          Continue shopping
        </Link>
      </div>
      <section aria-labelledby="summary" className="rounded-lg bg-ivory p-6 md:p-8 lg:sticky lg:top-28 lg:self-start">
        <h2 id="summary" className="text-d4">
          Summary
        </h2>
        <dl className="mt-5 grid grid-cols-[1fr_auto] gap-y-3">
          <dt>Subtotal</dt>
          <dd className="text-end tabular-nums">{moneyExact(subtotal)}</dd>
          <dt>Standard shipping</dt>
          <dd className="text-end tabular-nums">{standard.cents ? moneyExact(standard.cents) : "Free"}</dd>
          <dt className="mt-2 border-t border-charcoal/15 pt-4 text-lg font-medium">Total</dt>
          <dd className="mt-2 border-t border-charcoal/15 pt-4 text-end text-lg font-medium">
            <LivePrice cents={subtotal + standard.cents} />
          </dd>
        </dl>
        <p className="mt-3 text-sm text-muted-foreground">
          {settings.freeOverCents > 0 && missing > 0 && `Add ${money(missing)} more for free standard shipping. `}
          Sales tax isn&rsquo;t included.
        </p>
        <Button asChild size="lg" className="mt-6 w-full">
          <Link href="/checkout">Checkout</Link>
        </Button>
      </section>
    </div>
  );
}

export function Notes({ notes }: { notes: string[] }) {
  if (!notes.length) return null;
  return (
    <ul role="status" className="mb-6 grid gap-1 rounded-md border border-gold-ink/40 bg-gold/10 px-4 py-3 text-[0.9375rem]">
      {notes.map((n) => (
        <li key={n}>{n}</li>
      ))}
    </ul>
  );
}
