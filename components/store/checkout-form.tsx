"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState } from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { placeOrder, type CheckoutState } from "@/lib/actions/cart";
import { cart, subtotalOf, type CartLine } from "@/lib/cart";
import { moneyExact } from "@/lib/format";
import { shippingOptions, type Settings, type ShippingMethod } from "@/lib/settings";
import { shipsTo } from "@/lib/site";
import type { Address } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Notes } from "./cart-page";
import { FormNote, Submit, submitWith, TextField } from "./form";
import { Empty } from "./page-header";
import { Photo } from "./photo";
import { useFreshCart } from "./use-fresh-cart";

export type CheckoutDefaults = {
  signedIn: boolean;
  email?: string;
  name?: string;
  phone?: string | null;
  address?: Address | null;
};

export function CheckoutForm({
  settings,
  defaults,
  readOnly,
}: {
  settings: Settings;
  defaults: CheckoutDefaults;
  readOnly: string | null;
}) {
  const router = useRouter();
  const { lines, notes, ready, check } = useFreshCart();
  const [method, setMethod] = useState<ShippingMethod>("standard");
  const [state, action, pending] = useActionState<CheckoutState, FormData>(placeOrder, {});

  useEffect(() => {
    if (state.token) {
      router.push(`/order/${state.token}`);
      cart.clear();
    } else if (state.stale) void check();
  }, [state, router, check]);

  if (state.token)
    return (
      <p role="status" className="shell pb-40 text-lg">
        Order reserved. Opening your confirmation.
      </p>
    );
  if (ready && !lines.length)
    return (
      <div className="shell pb-16">
        <Notes notes={notes} />
        <Empty
          title="There’s nothing to check out"
          action={
            <Button asChild size="lg">
              <Link href="/shop">Shop all products</Link>
            </Button>
          }
        >
          Add something to your cart first and come back here.
        </Empty>
      </div>
    );

  const subtotal = subtotalOf(lines);
  const options = shippingOptions(settings, subtotal);
  const shipping = options.find((o) => o.id === method)!;
  const total = subtotal + shipping.cents;
  const a = defaults.address;

  return (
    <div className="shell grid gap-x-16 gap-y-8 pb-20 md:pb-28 lg:grid-cols-[minmax(0,1fr)_25rem]">
      <aside aria-label="Order summary" className="lg:order-last">
        <div className="hidden rounded-lg bg-ivory p-8 lg:sticky lg:top-28 lg:block">
          <h2 className="mb-5 text-d4">Order summary</h2>
          <Summary lines={lines} shippingCents={shipping.cents} total={total} />
        </div>
        <h2 className="sr-only lg:hidden">Order summary</h2>
        <Accordion type="single" collapsible className="rounded-lg bg-ivory px-5 lg:hidden">
          <AccordionItem value="summary">
            <AccordionTrigger>
              <span className="flex flex-1 justify-between pe-4">
                Order summary <span className="tabular-nums">{moneyExact(total)}</span>
              </span>
            </AccordionTrigger>
            <AccordionContent className="text-foreground">
              <Summary lines={lines} shippingCents={shipping.cents} total={total} />
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </aside>

      <form action={action} onSubmit={submitWith(action)} noValidate className="grid gap-12">
        <div className="grid gap-4 empty:hidden">
          <Notes notes={notes} />
          {readOnly && <p className="rounded-md border border-gold-ink/40 bg-gold/10 px-4 py-3">{readOnly}</p>}
          <FormNote state={state} />
        </div>
        <input type="hidden" name="cart" value={JSON.stringify(lines.map(({ variantId, qty }) => ({ variantId, qty })))} />
        <input type="hidden" name="expected" value={total} />

        <Step title="Contact">
          {!defaults.signedIn && (
            <p className="text-[0.9375rem] text-muted-foreground sm:col-span-6">
              Have an account?{" "}
              <Link href="/sign-in?next=/checkout" className="textlink text-foreground">
                Sign in
              </Link>{" "}
              and this order will be saved to it.
            </p>
          )}
          <TextField name="name" label="Full name" autoComplete="name" state={state} defaultValue={defaults.name} className="sm:col-span-6" />
          <TextField name="email" label="Email" type="email" autoComplete="email" state={state} defaultValue={defaults.email} className="sm:col-span-3" />
          <TextField name="phone" label="Phone" type="tel" autoComplete="tel" optional state={state} defaultValue={defaults.phone ?? ""} className="sm:col-span-3" />
        </Step>

        <Step title="Shipping address">
          <TextField name="line1" label="Street address" autoComplete="address-line1" state={state} defaultValue={a?.line1} className="sm:col-span-6" />
          <TextField name="line2" label="Apartment, floor" autoComplete="address-line2" optional state={state} defaultValue={a?.line2} className="sm:col-span-6" />
          <TextField name="city" label="City" autoComplete="address-level2" state={state} defaultValue={a?.city} className="sm:col-span-3" />
          <TextField name="region" label="State" autoComplete="address-level1" state={state} defaultValue={a?.region} className="sm:col-span-2" />
          <TextField name="postcode" label="ZIP" autoComplete="postal-code" inputMode="numeric" state={state} defaultValue={a?.postcode} />
          <input type="hidden" name="country" value={shipsTo[0]} />
          <p className="text-sm text-muted-foreground sm:col-span-6">We ship within the {shipsTo[0]} only for now.</p>
          {defaults.signedIn && (
            <label className="flex cursor-pointer items-center gap-3 text-[0.9375rem] sm:col-span-6">
              <Checkbox name="remember" defaultChecked />
              Save this address to my account
            </label>
          )}
        </Step>

        <Step title="Delivery">
          <RadioGroup name="shipping" value={method} onValueChange={(v) => setMethod(v as ShippingMethod)} aria-label="Delivery" className="gap-0 rounded-md border border-input bg-card sm:col-span-6">
            {options.map((o) => (
              <label key={o.id} className="flex cursor-pointer items-center gap-4 px-4 py-4 not-last:border-b">
                <RadioGroupItem value={o.id} />
                <span className="flex-1">
                  <span className="block font-medium">{o.label}</span>
                  <span className="text-sm text-muted-foreground">{o.detail}</span>
                </span>
                <span className="tabular-nums">{o.cents ? moneyExact(o.cents) : "Free"}</span>
              </label>
            ))}
          </RadioGroup>
          <TextField name="note" label="Note for the parcel" optional multiline maxLength={500} state={state} hint="A gift message, or anything the courier should know." className="sm:col-span-6" />
        </Step>

        <Step title="Payment">
          <div className="rounded-md border border-input bg-card p-5 sm:col-span-6">
            <p className="font-medium">Online payment isn&rsquo;t available yet</p>
            <p className="mt-1.5 text-muted-foreground">
              Placing this order reserves your items and gives you an order number. Nothing is charged. We&rsquo;ll contact
              you to arrange payment, and nothing ships until that&rsquo;s done.
            </p>
          </div>
          <div className="sm:col-span-6">
            <Submit pending={pending} busy="Reserving" disabled={pending || !ready || !lines.length} className="w-full sm:w-auto sm:min-w-64">
              Reserve order, {moneyExact(total)}
            </Submit>
            <p className="mt-4 max-w-[60ch] text-sm text-muted-foreground">
              By placing this order you agree to our{" "}
              <Link href="/terms" className="textlink">
                terms
              </Link>{" "}
              and{" "}
              <Link href="/privacy" className="textlink">
                privacy policy
              </Link>
              .
            </p>
          </div>
        </Step>
      </form>
    </div>
  );
}

function Step({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-5 font-heading text-d3">{title}</legend>
      <div className="grid gap-x-4 gap-y-5 sm:grid-cols-6">{children}</div>
    </fieldset>
  );
}

function Summary({ lines, shippingCents, total }: { lines: CartLine[]; shippingCents: number; total: number }) {
  return (
    <>
      <ul className="grid gap-4">
        {lines.map((l) => (
          <li key={l.variantId} className="flex items-center gap-4">
            <div className="relative aspect-4/5 w-14 shrink-0 overflow-hidden rounded-sm bg-cream">
              <Photo src={l.image} alt="" sizes="56px" />
            </div>
            <div className="min-w-0 flex-1 text-[0.9375rem]">
              <p className="font-medium">{l.name}</p>
              <p className="text-sm text-muted-foreground">
                {l.label}, {l.qty} × {moneyExact(l.priceCents)}
              </p>
            </div>
            <p className="tabular-nums">{moneyExact(l.priceCents * l.qty)}</p>
          </li>
        ))}
      </ul>
      <Totals subtotal={total - shippingCents} shipping={shippingCents} total={total} />
    </>
  );
}

export function Totals({ subtotal, shipping, total, className }: { subtotal: number; shipping: number; total: number; className?: string }) {
  return (
    <dl className={cn("mt-6 grid grid-cols-[1fr_auto] gap-y-2.5 border-t border-charcoal/15 pt-5", className)}>
      <dt>Subtotal</dt>
      <dd className="text-end tabular-nums">{moneyExact(subtotal)}</dd>
      <dt>Shipping</dt>
      <dd className="text-end tabular-nums">{shipping ? moneyExact(shipping) : "Free"}</dd>
      <dt className="pt-2 text-lg font-medium">Total</dt>
      <dd className="pt-2 text-end text-lg font-medium tabular-nums">{moneyExact(total)}</dd>
      <dd className="col-span-2 text-sm text-muted-foreground">Sales tax isn&rsquo;t included.</dd>
    </dl>
  );
}
