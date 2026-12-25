"use client";

import Image from "next/image";
import { ChevronDown } from "lucide-react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { JAR, roomFor, roomProps } from "@/lib/honey";
import { number } from "@/lib/i18n";
import { mainNav } from "@/lib/site";
import { cn } from "@/lib/utils";
import { Go } from "./heading";
import { Link, useLang, usePath, useTwo } from "./lang";
import { settle } from "./motion";

export type ShopPanelData = {
  total: number;
  jars: { slug: string; name: string; pfund: number | null; image: string; price: string }[];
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
  const wanted = useRef(false);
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
    if (wanted.current === next) return;
    wanted.current = next;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(next), next ? 120 : 220);
  };

  // Links may lead to the page that's already open, so closing can't wait for the address to change.
  const shut = () => {
    clearTimeout(timer.current);
    setOpen(false);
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
            // Moving, not entering: changing the language can put this word under a pointer that lies still.
            onPointerMove={(e) => {
              if (e.pointerType !== "mouse") return;
              setOver(href);
              later(shop);
            }}
            onPointerLeave={(e) => e.pointerType === "mouse" && shop && later(false)}
          >
            {lit === href && (
              <m.span
                layoutId="nav-pill"
                aria-hidden
                transition={{ duration: 0.45, ease: settle }}
                className="absolute inset-0 rounded-[10px] bg-secondary"
              />
            )}
            <span className="relative flex items-center">
              <Link
                href={href}
                onClick={shut}
                aria-current={active === href ? "page" : undefined}
                className={cn("block py-2 text-[0.9375rem] font-semibold whitespace-nowrap transition-colors duration-300", active === href && "text-brand", shop ? "ps-3.5 pe-0.5" : "px-3 xl:px-3.5")}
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
                  className="grid h-10 w-7 place-items-center rounded-[10px] pe-1"
                >
                  <ChevronDown className={cn("size-4 transition-transform duration-200", open && "rotate-180")} strokeWidth={1.75} />
                </button>
              )}
            </span>
          </li>
        );
      })}
      <AnimatePresence>
        {open && (
          <m.li
            id={id}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8, transition: { duration: 0.18 } }}
            transition={{ duration: 0.45, ease: settle }}
            onPointerEnter={(e) => e.pointerType === "mouse" && later(true)}
            onPointerLeave={(e) => e.pointerType === "mouse" && later(false)}
            onClick={(e) => {
              if (!(e.target as Element).closest("a")) return;
              // The panel goes from under the pointer, which then never leaves it.
              wanted.current = false;
              shut();
            }}
            className="absolute inset-x-0 top-full pt-2"
          >
            <ShopPanel {...panel} />
          </m.li>
        )}
      </AnimatePresence>
    </ul>
  );
}

function ShopPanel({ jars, categories, total }: ShopPanelData) {
  const lang = useLang();
  const t = useTwo();
  return (
    <div className="grid grid-cols-[15rem_minmax(0,1fr)] gap-5 rounded-2xl border border-border bg-card p-5 shadow-floating">
      <div className="flex flex-col">
        <ul>
          {categories.map((c) => (
            <li key={c.slug}>
              <Link
                href={c.slug === "gift-sets" ? "/gift-sets" : `/shop?category=${c.slug}`}
                className="flex items-baseline justify-between rounded-[10px] px-3 py-2 font-semibold transition-colors duration-300 hover:bg-secondary"
              >
                {c.name}
                <span className="text-sm font-medium text-muted-foreground tabular-nums">{number(lang, c.count)}</span>
              </Link>
            </li>
          ))}
        </ul>
        <Button asChild className="mt-auto">
          <Link href="/shop">
            {t(`همهٔ ${number(lang, total)} محصول`, `All ${total} products`)}
            <Go />
          </Link>
        </Button>
      </div>
      <ul className="grid grid-cols-6 gap-3">
        {jars.map((j) => (
          <li key={j.slug}>
            <Link href={`/shop/${j.slug}`} className="group/jar block rounded-xl p-2 pb-3 text-center transition-colors duration-300 hover:bg-muted">
              <span {...roomProps(roomFor(j))} className="room flex aspect-[0.86] items-end justify-center rounded-md px-3 pb-3">
                <Image src={j.image} alt="" {...JAR} sizes="8rem" className="h-auto w-full max-w-26 transition-transform duration-500 ease-settle group-hover/jar:-translate-y-1" />
              </span>
              <span className="mt-2.5 block leading-tight font-bold">{j.name}</span>
              <span className="mt-0.5 block text-sm text-muted-foreground">{j.price}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
