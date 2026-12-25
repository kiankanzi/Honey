"use client";

import { CookingPot, Droplet, Heart, LayoutGrid, User } from "lucide-react";
import { motion } from "motion/react";
import { number } from "@/lib/i18n";
import { useWishlist } from "@/lib/wishlist";
import { cn } from "@/lib/utils";
import { Link, useLang, usePath, useTwo } from "./lang";
import { settle } from "./motion";

const items = [
  { href: "/shop", label: { fa: "فروشگاه", en: "Shop" }, icon: LayoutGrid },
  { href: "/recipes", label: { fa: "آشپزی", en: "Recipes" }, icon: CookingPot },
  { href: "/find", label: { fa: "کدام عسل؟", en: "Which honey?" }, icon: Droplet },
  { href: "/wishlist", label: { fa: "پسندیده‌ها", en: "Saved" }, icon: Heart },
  { href: "/account", label: { fa: "حساب", en: "Account" }, icon: User },
];

/** The phone's main menu, where a thumb can reach it. The middle one is a drop of honey. */
export function Dock() {
  const path = usePath();
  const lang = useLang();
  const t = useTwo();
  const saved = useWishlist().length;
  return (
    <nav
      data-dock
      aria-label={t("میان‌بر", "Shortcuts")}
      style={{ viewTransitionName: "site-dock" }}
      className="fixed inset-x-3 bottom-[calc(0.625rem+env(safe-area-inset-bottom))] z-40 mx-auto max-w-lg rounded-[1.75rem] bg-milk text-bark shadow-[0_20px_36px_-18px_rgb(51_32_15/0.6),0_0_0_1px_rgb(82_50_20/0.07)] lg:hidden"
    >
      <ul className="grid h-16 grid-cols-5 px-1.5">
        {items.map(({ href, label, icon: Icon }) => {
          const on = path === href || path.startsWith(`${href}/`);
          const drop = href === "/find";
          return (
            <li key={href}>
              <Link href={href} aria-current={on ? "page" : undefined} className={cn("relative flex h-full flex-col items-center justify-end gap-0.5 pb-1.5 text-[0.6875rem] leading-[1.5] whitespace-nowrap", on ? "font-medium" : "text-muted-foreground")}>
                {drop ? (
                  <span className="absolute -top-5 grid size-14 rotate-45 place-items-center rounded-[14%_50%_50%_50%] bg-honey text-bark shadow-[0_12px_20px_-10px_rgb(138_77_8/0.9)]">
                    <Icon className="size-6 -rotate-45" strokeWidth={1.5} aria-hidden />
                  </span>
                ) : (
                  <span className="relative grid h-7 w-12 place-items-center">
                    {on && <motion.span layoutId="dock-pill" aria-hidden transition={{ duration: 0.45, ease: settle }} className="absolute inset-0 rounded-full bg-wax" />}
                    <Icon className={cn("relative size-5", href === "/wishlist" && saved > 0 && "fill-current")} strokeWidth={1.5} aria-hidden />
                  </span>
                )}
                {label[lang]}
                {href === "/wishlist" && saved > 0 && <span className="sr-only">، {number(lang, saved)}</span>}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
