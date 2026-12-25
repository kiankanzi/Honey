"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { subtotalOf } from "@/lib/cart";
import { moneyExact } from "@/lib/format";
import { shippingOptions, type Settings } from "@/lib/settings";
import { CartLines } from "./cart-lines";
import { Suggestion, type Extra } from "./cart-panel";
import { FreeShipping } from "./jar-meter";
import { Empty } from "./page-header";
import { LivePrice } from "./price";
import { useFreshCart } from "./use-fresh-cart";

export function CartPage({ settings, extras }: { settings: Settings; extras: Extra[] }) {
  const { lines, notes, ready } = useFreshCart();
  if (!ready && !lines.length)
    return (
      <div role="status" aria-label="Loading your cart" className="shell grid gap-6 pb-28">
        <Skeleton className="h-28 rounded-lg" />
        <Skeleton className="h-28 rounded-lg" />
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
                <Link href="/find">Find your honey</Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/shop">Shop all products</Link>
              </Button>
            </>
          }
        >
          If you don&rsquo;t know where to start, tell us what it&rsquo;s for and we&rsquo;ll point at a jar.
        </Empty>
      </div>
    );

  const subtotal = subtotalOf(lines);
  const standard = shippingOptions(settings, subtotal)[0];
  const missing = settings.freeOverCents - subtotal;
  const total = subtotal + standard.cents;
  return (
    <div className="shell grid gap-x-16 gap-y-8 pb-32 lg:grid-cols-[minmax(0,1fr)_25rem] lg:pb-28">
      <div>
        <Notes notes={notes} />
        <div className="border-y">
          <CartLines lines={lines} surface="var(--background)" />
        </div>
        <div className="mt-5">
          <Suggestion extras={extras} lines={lines} missing={missing} />
        </div>
        <Link href="/shop" className="textlink mt-6 inline-block py-1">
          Continue shopping
        </Link>
      </div>
      <section aria-labelledby="summary" className="rounded-2xl bg-ivory p-6 md:p-8 lg:sticky lg:top-28 lg:self-start">
        <h2 id="summary" className="text-d3">
          Summary
        </h2>
        <FreeShipping subtotal={subtotal} freeOver={settings.freeOverCents} className="mt-5" />
        <dl className="mt-6 grid grid-cols-[1fr_auto] gap-y-3 border-t border-charcoal/15 pt-5">
          <dt>Subtotal</dt>
          <dd className="text-end tabular-nums">{moneyExact(subtotal)}</dd>
          <dt>Standard shipping</dt>
          <dd className="text-end tabular-nums">{standard.cents ? moneyExact(standard.cents) : "Free"}</dd>
          <dt className="mt-2 border-t border-charcoal/15 pt-4 text-lg font-medium">Total</dt>
          <dd className="mt-2 border-t border-charcoal/15 pt-4 text-end text-lg font-medium">
            <LivePrice cents={total} />
          </dd>
        </dl>
        <p className="mt-3 text-sm text-muted-foreground">Sales tax isn&rsquo;t included.</p>
        <Button asChild size="lg" className="mt-6 w-full max-lg:hidden">
          <Link href="/checkout">Checkout</Link>
        </Button>
      </section>
      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-4 border-t border-charcoal/12 bg-card px-5 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] lg:hidden">
        <p className="text-sm text-muted-foreground">
          Total
          <LivePrice cents={total} className="block text-xl text-foreground" />
        </p>
        <Button asChild size="lg" className="flex-1">
          <Link href="/checkout">Checkout</Link>
        </Button>
      </div>
    </div>
  );
}

export function Notes({ notes }: { notes: string[] }) {
  if (!notes.length) return null;
  return (
    <ul role="status" className="mb-6 grid gap-1 rounded-lg bg-gold/20 px-4 py-3 text-[0.9375rem]">
      {notes.map((n) => (
        <li key={n}>{n}</li>
      ))}
    </ul>
  );
}
