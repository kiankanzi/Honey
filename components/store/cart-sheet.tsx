"use client";

import Image from "next/image";
import { Plus } from "lucide-react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { cart, cartPanel, subtotalOf, useCart, type CartLine } from "@/lib/cart";
import { money } from "@/lib/format";
import { CartLines } from "./cart-lines";
import { FreeShipping } from "./jar-meter";
import { Link, useLang, useTwo } from "./lang";
import { LivePrice } from "./price";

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
        <m.div
          key={pick.extra.variantId}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className="flex items-center gap-3.5 rounded-xl bg-muted p-2.5 pe-3.5"
        >
          <Link href={`/shop/${pick.extra.slug}`} tabIndex={-1} aria-hidden className="relative aspect-4/5 w-13 shrink-0 overflow-hidden rounded-[10px] bg-card">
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
            <Plus strokeWidth={1.75} />
          </Button>
        </m.div>
      )}
    </AnimatePresence>
  );
}

/** The cart, beside the page. */
export default function CartSheet({ freeOver, extras }: { freeOver: number; extras: Extra[] }) {
  const open = cartPanel.use();
  const lines = useCart();
  const subtotal = subtotalOf(lines);
  const lang = useLang();
  const t = useTwo();
  return (
    <Sheet open={open} onOpenChange={cartPanel.set}>
      <SheetContent
        side={lang === "fa" ? "left" : "right"}
        aria-describedby={undefined}
        // A link may lead to the page that's already open, and then nothing else would close it.
        onClick={(e) => (e.target as Element).closest("a") && cartPanel.set(false)}
        className="gap-0 p-0 data-[side=left]:w-[min(29rem,100vw)] data-[side=left]:sm:max-w-none data-[side=right]:w-[min(29rem,100vw)] data-[side=right]:sm:max-w-none sm:data-[side=left]:inset-y-3 sm:data-[side=left]:left-3 sm:data-[side=left]:h-auto sm:data-[side=right]:inset-y-3 sm:data-[side=right]:right-3 sm:data-[side=right]:h-auto sm:rounded-2xl sm:border! sm:border-border"
      >
        <SheetHeader className="h-18 justify-center px-6">
          <SheetTitle className="text-d3">{t("سبد شما", "Your cart")}</SheetTitle>
        </SheetHeader>
        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col overflow-y-auto px-6 pb-8">
            <p className="mt-2 text-lg text-muted-foreground">{t("هنوز چیزی اینجا نیست. بیشتر آدم‌ها از این‌ها شروع می‌کنند.", "Nothing in here yet. Here’s where most people start.")}</p>
            <ul className="mt-6 grid gap-2.5">
              {extras.slice(0, 3).map((e) => (
                <li key={e.variantId} className="flex items-center gap-4 rounded-xl bg-muted p-2.5 pe-3.5">
                  <Link href={`/shop/${e.slug}`} className="flex min-w-0 flex-1 items-center gap-4">
                    <span className="relative aspect-4/5 w-15 shrink-0 overflow-hidden rounded-[10px] bg-card">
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
                    <Plus strokeWidth={1.75} />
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
            <FreeShipping subtotal={subtotal} freeOver={freeOver} className="px-6 pb-5" />
            <div className="flex-1 overflow-x-hidden overflow-y-auto overscroll-contain px-6">
              <CartLines lines={lines} />
            </div>
            <div className="px-6 pt-3 pb-6">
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
  );
}
