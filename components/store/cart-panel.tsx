"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Check, Plus, ShoppingBag, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { Suspense, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { cart, cartPanel, lastAdded, subtotalOf, useCart, useCartCount, type CartLine } from "@/lib/cart";
import { money, plural } from "@/lib/format";
import { CartLines } from "./cart-lines";
import { FreeShipping } from "./jar-meter";
import { LivePrice } from "./price";

export function CartButton() {
  const count = useCartCount();
  return (
    <Button
      data-cart-button
      variant="ghost"
      size="icon"
      className="relative -me-2.5"
      aria-label={count ? `Cart, ${plural(count, "item")}` : "Cart, empty"}
      onClick={() => {
        lastAdded.set(null);
        cartPanel.set(true);
      }}
    >
      <ShoppingBag strokeWidth={1.5} />
      {count > 0 && (
        <motion.span
          key={count}
          aria-hidden
          initial={{ scale: 0.5 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", duration: 0.45, bounce: 0.35 }}
          className="absolute end-0.5 top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-gold px-1 text-xs font-semibold text-charcoal tabular-nums"
        >
          {count}
        </motion.span>
      )}
    </Button>
  );
}

/** Closes the panel and the notice when a link inside them, or anywhere else, changes the page. */
function CloseOnNavigate() {
  const path = usePathname();
  const last = useRef(path);
  useEffect(() => {
    // Not on first load: a quick click may already have opened it.
    if (last.current !== path) {
      cartPanel.set(false);
      lastAdded.set(null);
    }
    last.current = path;
  }, [path]);
  return null;
}

/** Something that could go in the cart with one press. */
export type Extra = Omit<CartLine, "qty">;

/**
 * One suggestion. While free shipping is within reach it's the cheapest thing that gets there,
 * otherwise it's the best seller that isn't in the cart yet.
 */
export function suggest(extras: Extra[], lines: CartLine[], missing: number) {
  const left = extras.filter((e) => !lines.some((l) => l.slug === e.slug));
  const reaches = missing > 0 ? left.filter((e) => e.priceCents >= missing).sort((a, b) => a.priceCents - b.priceCents)[0] : undefined;
  const close = reaches && reaches.priceCents <= missing + 1500;
  return close ? { extra: reaches, reaches: true } : left[0] ? { extra: left[0], reaches: false } : null;
}

export function Suggestion({ extras, lines, missing }: { extras: Extra[]; lines: CartLine[]; missing: number }) {
  const pick = suggest(extras, lines, missing);
  return (
    <AnimatePresence initial={false} mode="popLayout">
      {pick && (
        <motion.div
          key={pick.extra.variantId}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className="flex items-center gap-3.5 rounded-lg bg-ivory p-2.5 pe-3"
        >
          <Link href={`/shop/${pick.extra.slug}`} tabIndex={-1} aria-hidden className="relative aspect-4/5 w-13 shrink-0 overflow-hidden rounded-[8px_8px_16px_16px] bg-cream">
            <Image src={pick.extra.image} alt="" fill sizes="52px" className="object-cover" />
          </Link>
          <p className="min-w-0 flex-1 text-[0.9375rem] leading-snug">
            <Link href={`/shop/${pick.extra.slug}`} className="font-medium hover:underline">
              {pick.extra.name}
            </Link>
            <span className="block text-sm text-muted-foreground">
              {pick.reaches ? `${money(pick.extra.priceCents)}, and shipping is free` : `${pick.extra.label}, ${money(pick.extra.priceCents)}`}
            </span>
          </p>
          <Button
            size="icon"
            variant="outline"
            aria-label={`Add to cart: ${pick.extra.name}, ${pick.extra.label}`}
            onClick={() => cart.add(pick.extra)}
          >
            <Plus strokeWidth={1.5} />
          </Button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function CartPanel({ freeOverCents, extras }: { freeOverCents: number; extras: Extra[] }) {
  const open = cartPanel.use();
  const lines = useCart();
  const subtotal = subtotalOf(lines);
  return (
    <>
      <Suspense>
        <CloseOnNavigate />
      </Suspense>
      <Sheet open={open} onOpenChange={cartPanel.set}>
        <SheetContent
          aria-describedby={undefined}
          className="w-[min(28rem,100vw)] gap-0 p-0 sm:rounded-s-2xl data-[side=right]:w-[min(28rem,100vw)] data-[side=right]:sm:max-w-none"
        >
          <SheetHeader className="h-17 justify-center px-6">
            <SheetTitle className="text-d3">Your cart</SheetTitle>
          </SheetHeader>
          {lines.length === 0 ? (
            <div className="flex flex-1 flex-col overflow-y-auto px-6 pb-8">
              <p className="mt-2 text-lg text-muted-foreground">Nothing in here yet. Here&rsquo;s where most people start.</p>
              <ul className="mt-6 grid gap-2.5">
                {extras.slice(0, 3).map((e) => (
                  <li key={e.variantId} className="flex items-center gap-4 rounded-lg bg-ivory p-2.5 pe-3">
                    <Link href={`/shop/${e.slug}`} className="flex min-w-0 flex-1 items-center gap-4">
                      <span className="relative aspect-4/5 w-15 shrink-0 overflow-hidden rounded-[8px_8px_16px_16px] bg-cream">
                        <Image src={e.image} alt="" fill sizes="60px" className="object-cover" />
                      </span>
                      <span className="text-base leading-snug font-medium">
                        {e.name}
                        <span className="mt-0.5 block text-sm font-normal text-muted-foreground">
                          {e.label}, {money(e.priceCents)}
                        </span>
                      </span>
                    </Link>
                    <Button size="icon" variant="outline" aria-label={`Add to cart: ${e.name}, ${e.label}`} onClick={() => cart.add(e)}>
                      <Plus strokeWidth={1.5} />
                    </Button>
                  </li>
                ))}
              </ul>
              <div className="mt-auto grid gap-2.5 pt-8">
                <Button asChild size="lg">
                  <Link href="/find">Find your honey</Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link href="/shop">Shop all products</Link>
                </Button>
              </div>
            </div>
          ) : (
            <>
              <FreeShipping subtotal={subtotal} freeOver={freeOverCents} className="px-6 pb-4" />
              <div className="flex-1 overflow-x-hidden overflow-y-auto overscroll-contain border-t px-6">
                <CartLines lines={lines} />
              </div>
              <div className="border-t px-6 pt-4 pb-6">
                <Suggestion extras={extras} lines={lines} missing={freeOverCents - subtotal} />
                <div className="mt-4 flex items-baseline justify-between text-base">
                  <span>Subtotal</span>
                  <LivePrice cents={subtotal} className="text-2xl" />
                </div>
                <div className="mt-3.5 grid grid-cols-[2fr_3fr] gap-2.5">
                  <Button asChild variant="outline" size="lg" className="px-4">
                    <Link href="/cart">View cart</Link>
                  </Button>
                  <Button asChild size="lg">
                    <Link href="/checkout">Checkout</Link>
                  </Button>
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </>
  );
}

const STAYS = 6000;

/** Confirms what was just added without covering the page, so you can carry on choosing. */
export function CartNotice({ freeOverCents }: { freeOverCents: number }) {
  const added = lastAdded.use();
  const subtotal = subtotalOf(useCart());
  const [held, setHeld] = useState(false);
  useEffect(() => {
    if (!added || held) return;
    const id = setTimeout(() => lastAdded.set(null), STAYS);
    return () => clearTimeout(id);
  }, [added, held]);

  return (
    <div role="status" className="pointer-events-none fixed inset-x-0 bottom-[calc(var(--dock-h)+0.75rem)] z-50 px-3 lg:top-[calc(var(--header-h)-0.25rem)] lg:bottom-auto lg:px-0">
      <div className="mx-auto lg:max-w-[88rem] lg:px-8 xl:px-12">
        <AnimatePresence mode="popLayout">
          {added && (
            <motion.div
              key={added.line.variantId}
              data-cart-notice
              initial={{ opacity: 0, y: 14, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98, transition: { duration: 0.16 } }}
              onPointerEnter={() => setHeld(true)}
              onPointerLeave={() => setHeld(false)}
              onFocus={() => setHeld(true)}
              onBlur={() => setHeld(false)}
              className="pointer-events-auto relative mx-auto max-w-lg rounded-2xl bg-card p-4 text-charcoal shadow-[0_20px_44px_-18px_rgb(37_40_32/0.5),0_0_0_1px_rgb(37_40_32/0.08)] lg:me-0 lg:w-96"
            >
              <div className="flex items-center gap-4 pe-9">
                <span className="relative aspect-4/5 w-15 shrink-0 overflow-hidden rounded-[8px_8px_16px_16px] bg-ivory">
                  {added.line.image && <Image src={added.line.image} alt="" fill sizes="60px" className="object-cover" />}
                </span>
                <div className="min-w-0">
                  <p className="flex items-center gap-1.5 text-sm text-olive-ink">
                    <Check className="size-4" strokeWidth={2} aria-hidden /> In your cart
                  </p>
                  <p className="mt-0.5 text-base leading-snug font-medium">{added.line.name}</p>
                  <p className="text-sm text-muted-foreground tabular-nums">
                    {added.line.qty > 1 ? `${added.line.qty} × ` : ""}
                    {added.line.label}, {money(added.line.priceCents * added.line.qty)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close this message"
                onClick={() => lastAdded.set(null)}
                className="absolute end-2 top-2 grid size-10 place-items-center rounded-full text-olive-ink transition-colors hover:bg-ivory hover:text-charcoal"
              >
                <X className="size-4" />
              </button>
              {freeOverCents > 0 && <FreeShipping subtotal={subtotal} freeOver={freeOverCents} className="mt-3.5 max-lg:hidden" />}
              <div className="mt-3.5 grid grid-cols-2 gap-2.5">
                <Button
                  variant="outline"
                  onClick={() => {
                    lastAdded.set(null);
                    cartPanel.set(true);
                  }}
                >
                  View cart
                </Button>
                <Button asChild>
                  <Link href="/checkout">Checkout</Link>
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
