"use client";

import Image from "next/image";
import { Check, Plus, ShoppingBag, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { Suspense, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { cart, cartPanel, lastAdded, subtotalOf, useCart, useCartCount, type CartLine } from "@/lib/cart";
import { count as amount, money } from "@/lib/format";
import { number } from "@/lib/i18n";
import { CartLines } from "./cart-lines";
import { FreeShipping } from "./jar-meter";
import { Link, useLang, usePath, useTwo } from "./lang";
import { settle } from "./motion";
import { LivePrice } from "./price";

export function CartButton() {
  const count = useCartCount();
  const lang = useLang();
  const t = useTwo();
  return (
    <Button
      data-cart-button
      variant="ghost"
      size="icon"
      className="relative -me-2.5"
      aria-label={count ? t(`سبد خرید، ${number(lang, count)} قلم`, `Cart, ${amount(lang, count, "", "item")}`) : t("سبد خرید، خالی", "Cart, empty")}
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
          initial={{ scale: 0.6, y: -6 }}
          animate={{ scale: 1, y: 0 }}
          transition={{ duration: 0.45, ease: settle }}
          className="absolute end-0.5 top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-honey px-1 text-xs font-semibold text-bark tabular-nums"
        >
          {number(lang, count)}
        </motion.span>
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

/** Something that could go in the cart with one press. */
export type Extra = Omit<CartLine, "qty">;

/**
 * One suggestion. While free shipping is within reach it's the cheapest thing that gets there,
 * otherwise it's the best seller that isn't in the cart yet.
 */
export function suggest(extras: Extra[], lines: CartLine[], missing: number) {
  const left = extras.filter((e) => !lines.some((l) => l.slug === e.slug));
  const reaches = missing > 0 ? left.filter((e) => e.price >= missing).sort((a, b) => a.price - b.price)[0] : undefined;
  const close = reaches && reaches.price <= missing + 150_000;
  return close ? { extra: reaches, reaches: true } : left[0] ? { extra: left[0], reaches: false } : null;
}

export function Suggestion({ extras, lines, missing }: { extras: Extra[]; lines: CartLine[]; missing: number }) {
  const pick = suggest(extras, lines, missing);
  const lang = useLang();
  const t = useTwo();
  return (
    <AnimatePresence initial={false} mode="popLayout">
      {pick && (
        <motion.div
          key={pick.extra.variantId}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className="flex items-center gap-3.5 rounded-[1.5rem] bg-muted p-2.5 pe-3.5"
        >
          <Link href={`/shop/${pick.extra.slug}`} tabIndex={-1} aria-hidden className="relative aspect-4/5 w-13 shrink-0 overflow-hidden rounded-[10px_10px_22px_22px] bg-milk">
            <Image src={pick.extra.image} alt="" fill sizes="52px" className="object-cover" />
          </Link>
          <p className="min-w-0 flex-1 text-[0.9375rem] leading-snug">
            <Link href={`/shop/${pick.extra.slug}`} className="font-medium hover:underline">
              {pick.extra.name[lang]}
            </Link>
            <span className="block text-sm text-muted-foreground">
              {pick.reaches
                ? t(`${money(lang, pick.extra.price)}، و ارسال رایگان می‌شود`, `${money(lang, pick.extra.price)}, and shipping is free`)
                : t(`${pick.extra.label.fa}، ${money(lang, pick.extra.price)}`, `${pick.extra.label.en}, ${money(lang, pick.extra.price)}`)}
            </span>
          </p>
          <Button
            size="icon"
            variant="outline"
            aria-label={t(`افزودن به سبد: ${pick.extra.name.fa}، ${pick.extra.label.fa}`, `Add to cart: ${pick.extra.name.en}, ${pick.extra.label.en}`)}
            onClick={() => cart.add(pick.extra)}
          >
            <Plus strokeWidth={1.5} />
          </Button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function CartPanel({ freeOver, extras }: { freeOver: number; extras: Extra[] }) {
  const open = cartPanel.use();
  const lines = useCart();
  const subtotal = subtotalOf(lines);
  const lang = useLang();
  const t = useTwo();
  return (
    <>
      <Suspense>
        <CloseOnNavigate />
      </Suspense>
      <Sheet open={open} onOpenChange={cartPanel.set}>
        <SheetContent
          side={lang === "fa" ? "left" : "right"}
          aria-describedby={undefined}
          className="gap-0 p-0 data-[side=left]:w-[min(29rem,100vw)] data-[side=left]:sm:max-w-none data-[side=right]:w-[min(29rem,100vw)] data-[side=right]:sm:max-w-none sm:rounded-s-[2.75rem]"
        >
          <SheetHeader className="h-20 justify-center px-7">
            <SheetTitle className="text-d3">{t("سبد شما", "Your cart")}</SheetTitle>
          </SheetHeader>
          {lines.length === 0 ? (
            <div className="flex flex-1 flex-col overflow-y-auto px-7 pb-8">
              <p className="mt-2 text-lg text-muted-foreground">{t("هنوز چیزی اینجا نیست. بیشتر آدم‌ها از این‌ها شروع می‌کنند.", "Nothing in here yet. Here’s where most people start.")}</p>
              <ul className="mt-6 grid gap-2.5">
                {extras.slice(0, 3).map((e) => (
                  <li key={e.variantId} className="flex items-center gap-4 rounded-[1.5rem] bg-muted p-2.5 pe-3.5">
                    <Link href={`/shop/${e.slug}`} className="flex min-w-0 flex-1 items-center gap-4">
                      <span className="relative aspect-4/5 w-15 shrink-0 overflow-hidden rounded-[10px_10px_22px_22px] bg-milk">
                        <Image src={e.image} alt="" fill sizes="60px" className="object-cover" />
                      </span>
                      <span className="text-base leading-snug font-medium">
                        {e.name[lang]}
                        <span className="mt-0.5 block text-sm font-normal text-muted-foreground">
                          {t(`${e.label.fa}، ${money(lang, e.price)}`, `${e.label.en}, ${money(lang, e.price)}`)}
                        </span>
                      </span>
                    </Link>
                    <Button size="icon" variant="outline" aria-label={t(`افزودن به سبد: ${e.name.fa}، ${e.label.fa}`, `Add to cart: ${e.name.en}, ${e.label.en}`)} onClick={() => cart.add(e)}>
                      <Plus strokeWidth={1.5} />
                    </Button>
                  </li>
                ))}
              </ul>
              <div className="mt-auto grid gap-2.5 pt-8">
                <Button asChild size="lg">
                  <Link href="/find">{t("کدام عسل به شما می‌خورد؟", "Find your honey")}</Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link href="/shop">{t("دیدن همهٔ محصولات", "Shop all products")}</Link>
                </Button>
              </div>
            </div>
          ) : (
            <>
              <FreeShipping subtotal={subtotal} freeOver={freeOver} className="px-7 pb-5" />
              <div className="flex-1 overflow-x-hidden overflow-y-auto overscroll-contain px-7">
                <CartLines lines={lines} />
              </div>
              <div className="px-7 pt-3 pb-7">
                <Suggestion extras={extras} lines={lines} missing={freeOver - subtotal} />
                <div className="mt-4 flex items-baseline justify-between text-base">
                  <span>{t("جمع", "Subtotal")}</span>
                  <LivePrice toman={subtotal} className="heading text-2xl" />
                </div>
                <div className="mt-3.5 grid grid-cols-[2fr_3fr] gap-2.5">
                  <Button asChild variant="outline" size="lg" className="px-4">
                    <Link href="/cart">{t("دیدن سبد", "View cart")}</Link>
                  </Button>
                  <Button asChild size="lg">
                    <Link href="/checkout">{t("ثبت سفارش", "Checkout")}</Link>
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
    <div role="status" className="pointer-events-none fixed inset-x-0 bottom-[calc(var(--dock-h)+0.5rem)] z-50 px-3 lg:top-[calc(var(--header-h)-0.25rem)] lg:bottom-auto lg:px-0">
      <div className="mx-auto lg:max-w-[88rem] lg:px-8 xl:px-12">
        <AnimatePresence mode="popLayout">
          {added && (
            <motion.div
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
              className="pointer-events-auto relative mx-auto max-w-lg rounded-[2rem] bg-milk p-5 text-bark shadow-[0_30px_50px_-26px_rgb(51_32_15/0.7),0_0_0_1px_rgb(82_50_20/0.06)] lg:me-0 lg:w-[25rem]"
            >
              <div className="flex items-center gap-4 pe-9">
                <span className="relative aspect-4/5 w-15 shrink-0 overflow-hidden rounded-[10px_10px_22px_22px] bg-muted">
                  {added.line.image && <Image src={added.line.image} alt="" fill sizes="60px" className="object-cover" />}
                </span>
                <div className="min-w-0">
                  <p className="flex items-center gap-1.5 text-sm text-primary">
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
                className="absolute end-2 top-2 grid size-10 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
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
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
