"use client";

import Image from "next/image";
import { ChevronDown } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { JAR } from "@/lib/honey";
import { number } from "@/lib/i18n";
import { mainNav } from "@/lib/site";
import { cn } from "@/lib/utils";
import { Link, useLang, usePath, useTwo } from "./lang";
import { settle } from "./motion";

export type ShopPanelData = {
  total: number;
  jars: { slug: string; name: string; image: string; price: string }[];
  categories: { slug: string; name: string; count: number }[];
};

/** `path` is null while the address isn't known yet, so nothing is marked as current. */
export function NavLinks({ panel, path }: { panel: ShopPanelData; path?: null }) {
  return path === null ? <List panel={panel} current="" /> : <WithPath panel={panel} />;
}

function WithPath({ panel }: { panel: ShopPanelData }) {
  return <List panel={panel} current={usePath()} />;
}

function List({ panel, current }: { panel: ShopPanelData; current: string }) {
  const [over, setOver] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLUListElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const id = useId();
  const lang = useLang();
  const t = useTwo();
  const active = mainNav.find((n) => current === n.href || current.startsWith(`${n.href}/`))?.href ?? null;
  const lit = over ?? active;

  const [seen, setSeen] = useState(current);
  if (seen !== current) {
    setSeen(current);
    setOpen(false);
  }
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);

  // A short wait either way, so brushing past the word doesn't open or lose the panel.
  const later = (next: boolean) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(next), next ? 120 : 220);
  };

  return (
    <ul
      ref={root}
      className="flex items-center"
      onPointerLeave={() => setOver(null)}
      onKeyDown={(e) => {
        if (e.key !== "Escape" || !open) return;
        setOpen(false);
        root.current?.querySelector<HTMLElement>("[aria-expanded]")?.focus();
      }}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}
    >
      {mainNav.map(({ href, label }) => {
        const shop = href === "/shop";
        return (
          <li
            key={href}
            className="relative"
            onPointerEnter={(e) => {
              if (e.pointerType !== "mouse") return;
              setOver(href);
              later(shop);
            }}
            onPointerLeave={(e) => e.pointerType === "mouse" && shop && later(false)}
          >
            {lit === href && (
              <motion.span
                layoutId="nav-pill"
                aria-hidden
                transition={{ type: "spring", duration: 0.4, bounce: 0.1 }}
                className="absolute inset-0 rounded-full bg-[color-mix(in_srgb,currentColor_10%,transparent)]"
              />
            )}
            <span className="relative flex items-center">
              <Link
                href={href}
                aria-current={active === href ? "page" : undefined}
                className={cn("block py-2.5 text-base", shop ? "ps-4 pe-1" : "px-3.5 xl:px-4.5")}
              >
                {label[lang]}
              </Link>
              {shop && (
                <button
                  type="button"
                  aria-expanded={open}
                  aria-controls={id}
                  aria-label={t("محصولات فروشگاه", "See what’s in the shop")}
                  onClick={() => {
                    clearTimeout(timer.current);
                    setOpen(!open);
                  }}
                  className="grid h-10 w-7 place-items-center rounded-full pe-1"
                >
                  <ChevronDown className={cn("size-4 transition-transform duration-200", open && "rotate-180")} strokeWidth={1.5} />
                </button>
              )}
            </span>
          </li>
        );
      })}
      <AnimatePresence>
        {open && (
          <motion.li
            id={id}
            initial={{ opacity: 0, y: -14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8, transition: { duration: 0.18 } }}
            transition={{ duration: 0.45, ease: settle }}
            onPointerEnter={() => clearTimeout(timer.current)}
            onPointerLeave={(e) => e.pointerType === "mouse" && later(false)}
            className="absolute inset-x-0 top-full px-8 pt-2 text-bark xl:px-12"
          >
            <ShopPanel {...panel} />
          </motion.li>
        )}
      </AnimatePresence>
    </ul>
  );
}

function ShopPanel({ jars, categories, total }: ShopPanelData) {
  const lang = useLang();
  const t = useTwo();
  return (
    <div className="relative mx-auto grid max-w-[80rem] grid-cols-[17rem_minmax(0,1fr)] gap-x-6 overflow-hidden rounded-[2.75rem] bg-milk p-7 shadow-[0_40px_70px_-40px_rgb(51_32_15/0.6)]">
      <div className="flex flex-col">
        <ul>
          {categories.map((c) => (
            <li key={c.slug}>
              <Link
                href={c.slug === "gift-sets" ? "/gift-sets" : `/shop?category=${c.slug}`}
                className="group/row flex items-baseline justify-between rounded-2xl px-4 py-2.5 text-lg transition-colors duration-300 hover:bg-muted"
              >
                {c.name}
                <span className="text-sm text-muted-foreground tabular-nums">{number(lang, c.count)}</span>
              </Link>
            </li>
          ))}
        </ul>
        <Button asChild className="mt-auto">
          <Link href="/shop">{t(`همهٔ ${number(lang, total)} محصول`, `All ${total} products`)}</Link>
        </Button>
      </div>
      <div className="relative flex flex-col justify-end overflow-hidden rounded-[2rem] bg-cream px-6 pt-8 pb-5">
        {/* The jars stand along a shelf the colour of what's in them. */}
        <span aria-hidden className="absolute inset-x-0 bottom-0 h-[5.75rem] bg-wax" />
        <ul className="relative grid grid-cols-6 items-end gap-x-2">
          {jars.map((j) => (
            <li key={j.slug}>
              <Link href={`/shop/${j.slug}`} className="group/jar block text-center">
                <Image
                  src={j.image}
                  alt=""
                  {...JAR}
                  sizes="8rem"
                  className="mx-auto h-auto w-full max-w-30 transition-transform duration-500 ease-settle group-hover/jar:-translate-y-2.5"
                />
                <span className="mt-2.5 block heading text-lg leading-tight">{j.name}</span>
                <span className="mt-0.5 block text-sm text-muted-foreground">{j.price}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
