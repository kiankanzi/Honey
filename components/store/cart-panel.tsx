"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShoppingBag } from "lucide-react";
import { Suspense, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { cartPanel, subtotalOf, useCart, useCartCount } from "@/lib/cart";
import { money, plural } from "@/lib/format";
import { CartLines } from "./cart-lines";
import { LivePrice } from "./price";

export function CartButton() {
  const count = useCartCount();
  return (
    <Button
      variant="ghost"
      size="icon"
      className="relative -me-2.5"
      aria-label={count ? `Cart, ${plural(count, "item")}` : "Cart, empty"}
      onClick={() => cartPanel.set(true)}
    >
      <ShoppingBag strokeWidth={1.5} />
      {count > 0 && (
        <span
          aria-hidden
          className="absolute end-0.5 top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-gold px-1 text-xs font-semibold text-charcoal tabular-nums"
        >
          {count}
        </span>
      )}
    </Button>
  );
}

/** Closes the panel when a link inside it, or anywhere else, changes the page. */
function CloseOnNavigate() {
  const path = usePathname();
  const last = useRef(path);
  useEffect(() => {
    // Not on first load: a quick click may already have opened it.
    if (last.current !== path) cartPanel.set(false);
    last.current = path;
  }, [path]);
  return null;
}

export function CartPanel({ freeOverCents }: { freeOverCents: number }) {
  const open = cartPanel.use();
  const lines = useCart();
  const subtotal = subtotalOf(lines);
  const missing = freeOverCents - subtotal;
  return (
    <>
      <Suspense>
        <CloseOnNavigate />
      </Suspense>
      <Sheet open={open} onOpenChange={cartPanel.set}>
        <SheetContent aria-describedby={undefined} className="w-[min(28rem,100vw)] gap-0 p-0 data-[side=right]:w-[min(28rem,100vw)] data-[side=right]:sm:max-w-none">
          <SheetHeader className="h-18 justify-center border-b px-6">
            <SheetTitle className="text-d4">Your cart</SheetTitle>
          </SheetHeader>
          {lines.length === 0 ? (
            <div className="flex flex-1 flex-col items-start justify-center gap-5 px-6 pb-24">
              <p className="text-d3 font-heading">Nothing in here yet</p>
              <p className="text-muted-foreground">
                If you don&rsquo;t know where to start, the wildflower jar is the one we use every day.
              </p>
              <Button asChild>
                <Link href="/shop">Shop all products</Link>
              </Button>
            </div>
          ) : (
            <>
              <div className="flex-1 overflow-y-auto overscroll-contain px-6 py-6">
                <CartLines lines={lines} />
              </div>
              <div className="border-t bg-muted px-6 pt-5 pb-6">
                <div className="flex items-baseline justify-between">
                  <span>Subtotal</span>
                  <LivePrice cents={subtotal} className="text-xl font-medium" />
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  {freeOverCents > 0
                    ? missing > 0
                      ? `Add ${money(missing)} more for free standard shipping.`
                      : "Standard shipping is free on this order."
                    : "Shipping is worked out at checkout."}
                </p>
                <div className="mt-4 grid grid-cols-2 gap-2.5">
                  <Button asChild variant="outline">
                    <Link href="/cart">View cart</Link>
                  </Button>
                  <Button asChild>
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
