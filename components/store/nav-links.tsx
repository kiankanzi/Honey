"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useId, useRef, useState } from "react";
import { JAR, scaleGradient } from "@/lib/honey";
import { mainNav } from "@/lib/site";
import { cn } from "@/lib/utils";

export type ShopPanelData = {
  total: number;
  jars: { slug: string; name: string; image: string; grade: string; price: string }[];
  categories: { slug: string; name: string; description: string; count: number }[];
};

/** `path` is null while the address isn't known yet, so nothing is marked as current. */
export function NavLinks({ panel, path }: { panel: ShopPanelData; path?: null }) {
  return path === null ? <List panel={panel} current="" /> : <WithPath panel={panel} />;
}

function WithPath({ panel }: { panel: ShopPanelData }) {
  return <List panel={panel} current={usePathname()} />;
}

function List({ panel, current }: { panel: ShopPanelData; current: string }) {
  const [over, setOver] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLUListElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const id = useId();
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
                className="absolute inset-y-0 inset-x-0 rounded-full bg-[color-mix(in_srgb,currentColor_11%,transparent)]"
              />
            )}
            <span className="relative flex items-center">
              <Link
                href={href}
                aria-current={active === href ? "page" : undefined}
                className={cn("block py-2.5 text-[0.9375rem]", shop ? "ps-4 pe-1" : "px-3 xl:px-4")}
              >
                {label}
              </Link>
              {shop && (
                <button
                  type="button"
                  aria-expanded={open}
                  aria-controls={id}
                  aria-label="See what’s in the shop"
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
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2 }}
            onPointerEnter={() => clearTimeout(timer.current)}
            onPointerLeave={(e) => e.pointerType === "mouse" && later(false)}
            className="absolute inset-x-0 top-full px-8 text-charcoal xl:px-12"
          >
            <ShopPanel {...panel} />
          </motion.li>
        )}
      </AnimatePresence>
    </ul>
  );
}

function ShopPanel({ jars, categories, total }: ShopPanelData) {
  return (
    <div className="mx-auto grid max-w-[82rem] grid-cols-[minmax(0,1fr)_19rem] overflow-hidden rounded-2xl bg-card shadow-[0_24px_48px_-24px_rgb(37_40_32/0.45)]">
      <div className="flex flex-col justify-between p-6 pb-7">
        <ul className="grid grid-cols-6 items-end">
          {jars.map((j) => (
            <li key={j.slug}>
              <Link href={`/shop/${j.slug}`} className="group/jar block rounded-lg px-2 pt-3 text-center">
                <Image
                  src={j.image}
                  alt=""
                  {...JAR}
                  sizes="7rem"
                  className="mx-auto h-auto w-full max-w-24 transition-transform duration-300 ease-settle group-hover/jar:-translate-y-1.5"
                />
              </Link>
            </li>
          ))}
        </ul>
        <div aria-hidden className="h-2 rounded-full" style={{ background: scaleGradient }} />
        <ul className="grid grid-cols-6">
          {jars.map((j) => (
            <li key={j.slug} className="px-1 pt-3 text-center">
              <Link href={`/shop/${j.slug}`} className="block rounded-lg hover:underline">
                <span className="block font-heading text-lg leading-tight">{j.name}</span>
                <span className="mt-0.5 block text-sm text-olive-ink">{j.price}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <div className="bg-ivory p-4">
        <ul>
          {categories.map((c) => (
            <li key={c.slug}>
              <Link
                href={c.slug === "gift-sets" ? "/gift-sets" : `/shop?category=${c.slug}`}
                className="flex items-baseline justify-between rounded-lg px-3 py-2.5 transition-colors hover:bg-cream"
              >
                {c.name}
                <span className="text-sm text-olive-ink tabular-nums">{c.count}</span>
              </Link>
            </li>
          ))}
        </ul>
        <Link href="/shop" className="mt-2 block rounded-lg bg-forest px-3 py-3 text-center font-medium text-cream transition-colors hover:bg-forest-deep">
          See all {total} products
        </Link>
      </div>
    </div>
  );
}
