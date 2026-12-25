"use client";

import { ChevronLeft, Heart, Menu, User, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { number } from "@/lib/i18n";
import { mainNav } from "@/lib/site";
import { useWishlist } from "@/lib/wishlist";
import { cn } from "@/lib/utils";
import { Go } from "./heading";
import { LangSwitch, Link, useLang, usePath, useTwo } from "./lang";
import { Logo } from "./logo";

const more = [
  { href: "/gift-sets", label: { fa: "بسته‌های هدیه", en: "Gift sets" } },
  { href: "/faq", label: { fa: "پرسش‌ها", en: "Questions" } },
  { href: "/shipping-returns", label: { fa: "ارسال و بازگشت", en: "Shipping and returns" } },
];

/** The header card opens downwards into the whole menu. */
export function MobileMenu() {
  const [open, setOpen] = useState(false);
  const lang = useLang();
  const t = useTwo();
  const path = usePath();
  const saved = useWishlist().length;
  const close = () => setOpen(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="lg:hidden" aria-label={t("باز کردن منو", "Open menu")}>
          <Menu strokeWidth={2} />
        </Button>
      </SheetTrigger>
      <SheetContent
        side="top"
        showCloseButton={false}
        className="max-h-[calc(100svh-1.5rem)] gap-0 overflow-y-auto rounded-2xl border! border-border p-0 data-[side=top]:inset-x-3 data-[side=top]:top-3"
        aria-describedby={undefined}
      >
        <SheetTitle className="sr-only">{t("منو", "Menu")}</SheetTitle>
        <div className="flex h-16 shrink-0 items-center justify-between ps-3 pe-2.5">
          <Link href="/" onClick={close} aria-label={t("هایون، صفحهٔ اصلی", "HIVEN, home")} className="rounded-md p-1 pe-2">
            <Logo lang={lang} />
          </Link>
          <SheetClose asChild>
            <Button variant="secondary" size="icon" aria-label={t("بستن", "Close")}>
              <X strokeWidth={2} />
            </Button>
          </SheetClose>
        </div>
        <nav aria-label={t("منو", "Menu")} className="px-3 pb-3">
          <ul>
            {mainNav.map(({ href, label }) => {
              const on = path === href || path.startsWith(`${href}/`);
              return (
                <li key={href}>
                  <Link href={href} onClick={close} aria-current={on ? "page" : undefined} className={cn("flex items-center justify-between rounded-md px-3 py-2.5 text-lg font-bold transition-colors active:bg-secondary", on && "bg-secondary text-brand")}>
                    {label[lang]}
                    <ChevronLeft aria-hidden className="size-5 text-brand ltr:rotate-180" strokeWidth={2} />
                  </Link>
                </li>
              );
            })}
          </ul>
          <ul className="mt-2 flex flex-wrap gap-x-5 border-t px-3 pt-3 text-[0.9375rem] font-medium text-muted-foreground">
            {more.map(({ href, label }) => (
              <li key={href}>
                <Link href={href} onClick={close} className="block py-1.5">
                  {label[lang]}
                </Link>
              </li>
            ))}
            <li>
              <LangSwitch className="block py-1.5" />
            </li>
          </ul>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Button asChild size="lg" className="col-span-2">
              <Link href="/shop" onClick={close}>
                {t("خرید عسل", "Shop honey")}
                <Go />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="px-3">
              <Link href="/account" onClick={close}>
                <User strokeWidth={1.75} />
                {t("حساب شما", "Account")}
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="px-3">
              <Link href="/wishlist" onClick={close}>
                <Heart strokeWidth={1.75} className={cn(saved > 0 && "fill-primary")} />
                {t("پسندیده‌ها", "Wishlist")}
                {saved > 0 && <span className="text-muted-foreground tabular-nums">{number(lang, saved)}</span>}
              </Link>
            </Button>
          </div>
        </nav>
      </SheetContent>
    </Sheet>
  );
}
