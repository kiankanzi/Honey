"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import { useActionState, useEffect, useRef, useState } from "react";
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
import type { FormState } from "@/lib/validation";
import { cn } from "@/lib/utils";
import { Notes } from "./cart-page";
import { Fold } from "./motion";
import { LivePrice } from "./price";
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

const steps = [
  { title: "Contact", fields: ["name", "email", "phone"] },
  { title: "Delivery", fields: ["line1", "line2", "city", "region", "postcode", "country", "shipping", "note"] },
  { title: "Review", fields: [] },
];
const rules = () => import("@/lib/validation");

/**
 * One form in three steps. Every field stays in the document, so the order goes to the server exactly
 * as it always has; the steps only decide what's in front of you.
 */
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
  const [at, setAt] = useState(0);
  const [typed, setTyped] = useState<Record<string, string>>({});
  const [local, setLocal] = useState<FormState>({});
  const [withNote, setWithNote] = useState(false);
  const form = useRef<HTMLFormElement>(null);

  // A rejected order opens the step that needs attention.
  const [answered, setAnswered] = useState(state);
  if (state !== answered) {
    setAnswered(state);
    setLocal(state);
    const wrong = Object.keys(state.errors ?? {});
    const step = steps.findIndex((s) => s.fields.some((f) => wrong.includes(f)));
    if (step >= 0) setAt(step);
  }

  useEffect(() => {
    void rules();
  }, []);

  // The heading of a new step takes focus, so it's announced and in view. A field with a mistake goes first.
  const seen = useRef(0);
  useEffect(() => {
    if (seen.current === at) return;
    seen.current = at;
    if (form.current?.querySelector('[aria-invalid="true"]')) return;
    const heading = form.current?.querySelector<HTMLElement>(`[data-step="${at}"]`);
    heading?.focus({ preventScroll: true });
    heading?.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [at]);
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

  /** Checks this step with the same rules the server uses, then moves on. */
  const next = async () => {
    const values = Object.fromEntries([...new FormData(form.current!)].filter((x): x is [string, string] => typeof x[1] === "string"));
    const { checkoutSchema, fieldErrors } = await rules();
    const result = checkoutSchema.safeParse(values);
    const errors = result.success ? {} : fieldErrors(result.error);
    const here = Object.fromEntries(Object.entries(errors).filter(([k]) => steps[at].fields.includes(k)));
    setTyped(values);
    setLocal({ errors: here });
    if (!Object.keys(here).length) return setAt(at + 1);
    setTimeout(() => form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
  };

  const step = (i: number) => ({ index: i, title: steps[i].title, open: at === i, done: at > i, onOpen: () => setAt(i) });

  return (
    <div className="shell grid gap-x-16 gap-y-6 pb-20 md:pb-28 lg:grid-cols-[minmax(0,1fr)_25rem] xl:gap-x-24">
      <aside aria-label="Order summary" className="lg:order-last">
        <div className="hidden rounded-2xl bg-ivory p-7 lg:sticky lg:top-28 lg:block">
          <h2 className="mb-5 flex items-baseline justify-between text-d3">
            Your order
            <Link href="/cart" className="textlink font-sans text-[0.9375rem]">
              Change
            </Link>
          </h2>
          <Summary lines={lines} shippingCents={shipping.cents} total={total} />
        </div>
        <h2 className="sr-only lg:hidden">Order summary</h2>
        <Accordion type="single" collapsible className="rounded-xl bg-ivory px-5 lg:hidden">
          <AccordionItem value="summary">
            <AccordionTrigger>
              <span className="flex flex-1 justify-between pe-4">
                Your order <LivePrice cents={total} />
              </span>
            </AccordionTrigger>
            <AccordionContent className="text-foreground">
              <Summary lines={lines} shippingCents={shipping.cents} total={total} />
              <Link href="/cart" className="textlink mt-4 inline-block py-1">
                Change your cart
              </Link>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </aside>

      <form
        ref={form}
        action={action}
        onSubmit={(e) => {
          if (at === steps.length - 1) return submitWith(action)(e);
          e.preventDefault();
          void next();
        }}
        noValidate
      >
        <div className="mb-6 grid gap-4 empty:hidden">
          <Notes notes={notes} />
          {readOnly && <p className="rounded-lg bg-gold/20 px-4 py-3">{readOnly}</p>}
          <FormNote state={state} />
        </div>
        <input type="hidden" name="cart" value={JSON.stringify(lines.map(({ variantId, qty }) => ({ variantId, qty })))} />
        <input type="hidden" name="expected" value={total} />
        <input type="hidden" name="country" value={shipsTo[0]} />

        <Step {...step(0)} summary={[typed.name, typed.email, typed.phone]}>
          {!defaults.signedIn && (
            <p className="text-[0.9375rem] text-muted-foreground sm:col-span-6">
              Have an account?{" "}
              <Link href="/sign-in?next=/checkout" className="textlink text-foreground">
                Sign in
              </Link>{" "}
              and this order will be saved to it.
            </p>
          )}
          <TextField name="name" label="Full name" autoComplete="name" state={local} defaultValue={defaults.name} className="sm:col-span-6" />
          <TextField name="email" label="Email" type="email" autoComplete="email" state={local} defaultValue={defaults.email} className="sm:col-span-3" />
          <TextField name="phone" label="Phone" type="tel" autoComplete="tel" optional state={local} defaultValue={defaults.phone ?? ""} className="sm:col-span-3" />
          <Button type="submit" size="lg" className="w-full sm:col-span-6 sm:w-auto sm:justify-self-start sm:px-8">
            Continue to delivery
          </Button>
        </Step>

        <Step
          {...step(1)}
          summary={[
            [typed.line1, typed.line2].filter(Boolean).join(", "),
            `${typed.city}, ${typed.region} ${typed.postcode}`,
            `${shipping.label}, ${shipping.cents ? moneyExact(shipping.cents) : "free"}`,
          ]}
        >
          <TextField name="line1" label="Street address" autoComplete="address-line1" state={local} defaultValue={a?.line1} className="sm:col-span-6" />
          <TextField name="line2" label="Apartment, floor" autoComplete="address-line2" optional state={local} defaultValue={a?.line2} className="sm:col-span-6" />
          <TextField name="city" label="City" autoComplete="address-level2" state={local} defaultValue={a?.city} className="sm:col-span-3" />
          <div className="grid grid-cols-2 gap-4 sm:col-span-3">
            <TextField name="region" label="State" autoComplete="address-level1" state={local} defaultValue={a?.region} />
            <TextField name="postcode" label="ZIP" autoComplete="postal-code" inputMode="numeric" state={local} defaultValue={a?.postcode} />
          </div>
          <p className="text-sm text-muted-foreground sm:col-span-6">We ship within the {shipsTo[0]} only for now.</p>
          {defaults.signedIn && (
            <label className="flex cursor-pointer items-center gap-3 text-[0.9375rem] sm:col-span-6">
              <Checkbox name="remember" defaultChecked />
              Save this address to my account
            </label>
          )}
          <RadioGroup name="shipping" value={method} onValueChange={(v) => setMethod(v as ShippingMethod)} aria-label="Delivery" className="mt-2 gap-3 sm:col-span-6 sm:grid-cols-2">
            {options.map((o) => (
              <label
                key={o.id}
                className="flex cursor-pointer items-start gap-3.5 rounded-xl border border-input bg-card p-4 transition-[border-color,box-shadow] duration-200 has-data-[state=checked]:border-primary has-data-[state=checked]:shadow-[inset_0_0_0_1px_var(--primary)]"
              >
                <RadioGroupItem value={o.id} className="mt-0.5" />
                <span className="flex-1">
                  <span className="flex justify-between gap-3 font-medium">
                    {o.label}
                    <span className="tabular-nums">{o.cents ? moneyExact(o.cents) : "Free"}</span>
                  </span>
                  <span className="mt-0.5 block text-sm text-muted-foreground">{o.detail}</span>
                </span>
              </label>
            ))}
          </RadioGroup>
          <div className="sm:col-span-6">
            {!withNote && (
              <button type="button" onClick={() => setWithNote(true)} className="textlink py-1">
                Add a gift message or a note for the courier
              </button>
            )}
            <Fold open={withNote}>
              <TextField name="note" label="Note for the parcel" optional multiline rows={3} maxLength={500} state={local} hint="A gift message, or anything the courier should know." />
            </Fold>
          </div>
          <Button type="submit" size="lg" className="w-full sm:col-span-6 sm:w-auto sm:justify-self-start sm:px-8">
            Review your order
          </Button>
        </Step>

        <Step {...step(2)}>
          {typed.note && (
            <p className="sm:col-span-6">
              <span className="font-medium">Your note:</span> {typed.note}
            </p>
          )}
          <div className="rounded-xl bg-ivory p-5 sm:col-span-6 md:p-6">
            <h3 className="text-d4">Online payment isn&rsquo;t available yet</h3>
            <p className="mt-2 max-w-[60ch] leading-relaxed text-muted-foreground">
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

function Step({
  index,
  title,
  open,
  done,
  onOpen,
  summary,
  children,
}: {
  index: number;
  title: string;
  open: boolean;
  done: boolean;
  onOpen: () => void;
  /** What was filled in, shown once the step is behind you. */
  summary?: (string | undefined)[];
  children: React.ReactNode;
}) {
  return (
    <section aria-labelledby={`step-${index}`} className="border-t py-5 last:border-b md:py-6">
      <div className="flex items-start gap-4">
        <span
          aria-hidden
          className={cn(
            "mt-0.5 grid size-9 shrink-0 place-items-center rounded-full border border-input tabular-nums transition-colors duration-300",
            open && "border-gold bg-gold text-charcoal",
            done && "border-primary bg-primary text-primary-foreground",
          )}
        >
          {done ? <Check className="size-4.5" strokeWidth={2} /> : index + 1}
        </span>
        <div className={cn("min-w-0 flex-1", !open && !done && "text-muted-foreground")}>
          <h2
            id={`step-${index}`}
            data-step={index}
            tabIndex={-1}
            aria-current={open ? "step" : undefined}
            className="scroll-mt-26 text-d3 leading-10 outline-none"
          >
            {title}
          </h2>
          {done && (
            <p className="mt-1 grid leading-relaxed break-words text-muted-foreground">
              {summary?.filter(Boolean).map((line) => <span key={line}>{line}</span>)}
            </p>
          )}
        </div>
        {done && (
          <button type="button" onClick={onOpen} className="textlink py-2">
            Change<span className="sr-only"> {title.toLowerCase()}</span>
          </button>
        )}
      </div>
      <Fold open={open} className="sm:ps-13">
        <div className="grid gap-x-4 gap-y-5 pt-5 pb-3 sm:grid-cols-6">{children}</div>
      </Fold>
    </section>
  );
}

function Summary({ lines, shippingCents, total }: { lines: CartLine[]; shippingCents: number; total: number }) {
  return (
    <>
      <ul className="grid gap-4">
        {lines.map((l) => (
          <li key={l.variantId} className="flex items-center gap-4">
            <div className="relative aspect-4/5 w-14 shrink-0 overflow-hidden rounded-[8px_8px_16px_16px] bg-cream">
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
      <dd className="pt-2 text-end text-lg font-medium">
        <LivePrice cents={total} />
      </dd>
      <dd className="col-span-2 text-sm text-muted-foreground">Sales tax isn&rsquo;t included.</dd>
    </dl>
  );
}
