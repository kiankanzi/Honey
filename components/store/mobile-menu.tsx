"use client";

import Image from "next/image";
import { Menu } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { mainNav } from "@/lib/site";
import { LangSwitch, Link, useLang, useTwo } from "./lang";
import { settle } from "./motion";

const more = [
  { href: "/wishlist", label: { fa: "پسندیده‌ها", en: "Wishlist" } },
  { href: "/account", label: { fa: "حساب شما", en: "Account" } },
  { href: "/faq", label: { fa: "پرسش‌ها", en: "Questions" } },
  { href: "/shipping-returns", label: { fa: "ارسال و بازگشت", en: "Shipping and returns" } },
];

export function MobileMenu() {
  const [open, setOpen] = useState(false);
  const lang = useLang();
  const t = useTwo();
  const close = () => setOpen(false);
  const from = lang === "fa" ? 22 : -22;
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="-ms-3" aria-label={t("باز کردن منو", "Open menu")}>
          <Menu strokeWidth={1.5} className="flip" />
        </Button>
      </SheetTrigger>
      <SheetContent
        side={lang === "fa" ? "right" : "left"}
        className="gap-0 overflow-y-auto rounded-e-[2.5rem] bg-cream p-0 data-[side=left]:w-[min(24rem,88vw)] data-[side=right]:w-[min(24rem,88vw)]"
        aria-describedby={undefined}
      >
        <SheetHeader className="h-18 justify-center px-7">
          <SheetTitle className="font-sans text-base font-medium">{t("منو", "Menu")}</SheetTitle>
        </SheetHeader>
        <nav aria-label={t("منو", "Menu")} className="flex flex-1 flex-col pb-8">
          <ul className="px-7">
            {mainNav.map(({ href, label }, i) => (
              <motion.li key={href} initial={{ opacity: 0, x: from }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.08 + i * 0.045, duration: 0.5, ease: settle }}>
                <Link href={href} onClick={close} className="block heading py-1.5 text-[2rem] leading-[1.45]">
                  {label[lang]}
                </Link>
              </motion.li>
            ))}
          </ul>
          <Link href="/gift-sets" onClick={close} className="relative ms-0 me-7 mt-6 block aspect-5/3 overflow-hidden rounded-e-[3.5rem] bg-glaze text-milk">
            <Image src="/images/fa/set-winter.webp" alt="" fill sizes="22rem" className="object-cover object-[50%_66%]" />
            <span className="absolute start-7 bottom-5 rounded-full bg-milk px-4 py-1.5 text-base font-medium text-bark">{t("بسته‌های هدیه", "Gift sets")}</span>
          </Link>
          <ul className="mt-6 grid grid-cols-2 px-7">
            {more.map(({ href, label }) => (
              <li key={href}>
                <Link href={href} onClick={close} className="block py-2.5 text-base text-muted-foreground">
                  {label[lang]}
                </Link>
              </li>
            ))}
            <li>
              <LangSwitch className="block py-2.5 text-base text-muted-foreground" />
            </li>
          </ul>
        </nav>
      </SheetContent>
    </Sheet>
  );
}
