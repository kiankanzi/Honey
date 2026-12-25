"use client";

import Image from "next/image";
import { Check, ShoppingBag, X } from "lucide-react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { cartPanel, lastAdded, subtotalOf, useCart, useCartCount } from "@/lib/cart";
import { count as amount, money } from "@/lib/format";
import { number } from "@/lib/i18n";
import { useApart } from "./apart";
import type { Extra } from "./cart-sheet";
import { FreeShipping } from "./jar-meter";
import { Link, useLang, usePath, useTwo } from "./lang";
import { settle } from "./motion";

/** The one filled button in the header: the cart, with how many things are in it. */
export function CartButton() {
  const count = useCartCount();
  const lang = useLang();
  const t = useTwo();
  return (
    <Button
      data-cart-button
      className="gap-2 px-3 lg:ms-1.5 lg:px-4"
      aria-label={count ? t(`سبد خرید، ${number(lang, count)} قلم`, `Cart, ${amount(lang, count, "", "item")}`) : t("سبد خرید، خالی", "Cart, empty")}
      onClick={() => {
        lastAdded.set(null);
        cartPanel.set(true);
      }}
    >
      <ShoppingBag strokeWidth={2} className="size-5" />
      <span className="max-lg:hidden">{t("سبد", "Cart")}</span>
      {count > 0 && (
        <m.span
          key={count}
          aria-hidden
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: settle }}
          className="grid h-5.5 min-w-5.5 place-items-center rounded-[7px] bg-foreground px-1.5 text-[0.8125rem] leading-none font-bold text-white tabular-nums"
        >
          {number(lang, count)}
        </m.span>
      )}
    </Button>
  );
}

/** Closes the panel and the notice when a link inside them, or anywhere else, changes the page. */
function CloseOnNavigate() {
  const path = usePath();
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

const load = () => import("./cart-sheet");
const CartSheet = lazy(load);

/** The cart beside the page. It's fetched once the page is at rest, and stays from the first time it's opened. */
export function CartPanel({ freeOver, extras }: { freeOver: number; extras: Extra[] }) {
  const open = cartPanel.use();
  const [used, setUsed] = useState(false);
  if (open && !used) setUsed(true);
  useApart(load);
  return (
    <>
      <Suspense>
        <CloseOnNavigate />
      </Suspense>
      {used && (
        <Suspense>
          <CartSheet freeOver={freeOver} extras={extras} />
        </Suspense>
      )}
    </>
  );
}

const STAYS = 6000;

/** Confirms what was just added without covering the page, so you can carry on choosing. */
export function CartNotice({ freeOver }: { freeOver: number }) {
  const added = lastAdded.use();
  const lang = useLang();
  const t = useTwo();
  const subtotal = subtotalOf(useCart());
  const [held, setHeld] = useState(false);
  useEffect(() => {
    if (!added || held) return;
    const id = setTimeout(() => lastAdded.set(null), STAYS);
    return () => clearTimeout(id);
  }, [added, held]);

  return (
    <div role="status" data-over-pages className="pointer-events-none fixed inset-x-0 bottom-[calc(var(--dock-h)+0.5rem)] z-50 px-3 lg:top-[calc(var(--header-h)+0.625rem)] lg:bottom-auto lg:px-0">
      <div className="shell max-lg:px-0">
        <AnimatePresence mode="popLayout">
          {added && (
            <m.div
              key={added.line.variantId}
              data-cart-notice
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8, transition: { duration: 0.2 } }}
              transition={{ duration: 0.5, ease: settle }}
              onPointerEnter={() => setHeld(true)}
              onPointerLeave={() => setHeld(false)}
              onFocus={() => setHeld(true)}
              onBlur={() => setHeld(false)}
              className="pointer-events-auto relative mx-auto max-w-lg rounded-2xl border border-border bg-card p-4.5 shadow-floating lg:me-0 lg:w-[24rem]"
            >
              <div className="flex items-center gap-4 pe-9">
                <span className="relative aspect-4/5 w-15 shrink-0 overflow-hidden rounded-[10px] bg-muted">
                  {added.line.image && <Image src={added.line.image} alt="" fill sizes="60px" className="object-cover" />}
                </span>
                <div className="min-w-0">
                  <p className="flex items-center gap-1.5 text-sm font-semibold text-success">
                    <Check className="size-4" strokeWidth={2} aria-hidden /> {t("به سبد اضافه شد", "In your cart")}
                  </p>
                  <p className="mt-0.5 text-base leading-snug font-medium">{added.line.name[lang]}</p>
                  <p className="text-sm text-muted-foreground tabular-nums">
                    {added.line.qty > 1 ? `${number(lang, added.line.qty)} × ` : ""}
                    {t(added.line.label.fa, added.line.label.en)}{t("، ", ", ")}{money(lang, added.line.price * added.line.qty)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label={t("بستن این پیام", "Close this message")}
                onClick={() => lastAdded.set(null)}
                className="absolute end-2 top-2 grid size-10 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              >
                <X className="size-4" />
              </button>
              {freeOver > 0 && <FreeShipping subtotal={subtotal} freeOver={freeOver} className="mt-3.5 max-lg:hidden" />}
              <div className="mt-3.5 grid grid-cols-2 gap-2.5">
                <Button
                  variant="outline"
                  onClick={() => {
                    lastAdded.set(null);
                    cartPanel.set(true);
                  }}
                >
                  {t("دیدن سبد", "View cart")}
                </Button>
                <Button asChild>
                  <Link href="/checkout">{t("ثبت سفارش", "Checkout")}</Link>
                </Button>
              </div>
            </m.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
