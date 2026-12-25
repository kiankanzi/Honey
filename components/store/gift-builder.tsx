"use client";

import { Plus, X } from "lucide-react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { CardProduct } from "@/lib/card";
import { money } from "@/lib/format";
import { cutoutFor, roomFor, roomProps } from "@/lib/honey";
import { number } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { addToCart } from "./add-button";
import { Jar } from "./jar";
import { useLang, useTwo } from "./lang";
import { settle } from "./motion";
import { LivePrice } from "./price";

const PLACES = 3;
const sizeOf = (p: CardProduct) => p.variants.find((v) => v.stock > 0);

/** A tray with three places. Put any honeys you like on it, then put all three in the cart at once. */
export function GiftBuilder({ honeys }: { honeys: CardProduct[] }) {
  const lang = useLang();
  const t = useTwo();
  const [places, setPlaces] = useState<({ id: string; key: number } | null)[]>(() => {
    // The palest and the darkest are already on it, so there's something to look at and one place to fill.
    const ready = honeys.filter(sizeOf);
    const start = ready.length > 1 ? [ready[0], null, ready[ready.length - 1]] : Array<null>(PLACES).fill(null);
    return start.map((h, i) => h && { id: h.id, key: -1 - i });
  });
  const [count, setCount] = useState(0);
  const chosen = places.flatMap((p) => (p ? honeys.filter((h) => h.id === p.id) : []));
  const total = chosen.reduce((sum, h) => sum + (sizeOf(h)?.price ?? 0), 0);
  const full = chosen.length === PLACES;

  const put = (id: string) => {
    const free = places.indexOf(null);
    if (free < 0) return;
    setPlaces(places.map((p, i) => (i === free ? { id, key: count } : p)));
    setCount(count + 1);
  };
  const take = (i: number) => setPlaces(places.map((p, x) => (x === i ? null : p)));

  return (
    <div data-product className="panel grid grid-cols-[minmax(0,1fr)] overflow-hidden shadow-floating! lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="p-4 md:p-7">
        <p className="font-bold">{t("سه شیشه انتخاب کنید", "Choose three jars")}</p>
        <ul aria-label={t("عسل‌ها", "Honeys to choose from")} className="mt-3 grid grid-cols-3 gap-2 md:gap-3">
          {honeys.map((h) => {
            const size = sizeOf(h);
            const times = chosen.filter((c) => c.id === h.id).length;
            return (
              <li key={h.id}>
                <button
                  type="button"
                  disabled={full || !size}
                  onClick={() => put(h.id)}
                  aria-label={
                    size
                      ? t(`گذاشتن ${h.name}، ${size.label}، ${money(lang, size.price)}${times ? `. ${number(lang, times)} تا گذاشته‌اید` : ""}`, `Put ${h.name} in, ${size.label}, ${money(lang, size.price)}${times ? `. ${times} chosen` : ""}`)
                      : t(`${h.name}، تمام شده`, `${h.name}, sold out`)
                  }
                  className={cn(
                    "group h-full w-full rounded-xl border bg-card p-1.5 pb-2.5 text-center transition-[border-color,box-shadow,opacity] duration-300 ease-settle enabled:hover:border-edge enabled:hover:shadow-lying disabled:cursor-default",
                    times > 0 && "border-primary shadow-[0_0_0_1px_var(--primary)]",
                    (full || !size) && !times && "opacity-55",
                  )}
                >
                  <span {...roomProps(roomFor(h))} className="room relative flex aspect-[1.1] items-end justify-center rounded-[10px] pb-[8%]">
                    <Jar src={cutoutFor(h.slug)!} sizes="(min-width: 768px) 6.25rem, 3.5rem" flies={false} className="w-[58%]" />
                    <span aria-hidden className={cn("absolute end-1.5 top-1.5 grid size-6 place-items-center rounded-full bg-card text-sm font-bold shadow-lying transition-colors duration-300 group-enabled:group-hover:bg-primary", times > 0 && "bg-primary")}>
                      {times > 0 ? number(lang, times) : <Plus className="size-3.5" strokeWidth={2.5} />}
                    </span>
                  </span>
                  <span className="mt-2 block text-sm leading-snug font-bold md:text-[0.9375rem]">{h.short}</span>
                  <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground md:text-sm">{size ? money(lang, size.price) : t("تمام شده", "Sold out")}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="comb relative isolate flex flex-col justify-center gap-6 border-t bg-secondary/60 p-4 md:p-8 lg:border-s lg:border-t-0">
        <ul aria-label={t("سینی شما", "Your tray")} className="grid grid-cols-3 gap-2 md:gap-3">
          {places.map((p, i) => {
            const honey = p && honeys.find((h) => h.id === p.id);
            return (
              <li key={i} className="relative aspect-[0.8]">
                <span aria-hidden className={cn("absolute inset-0 grid place-items-center rounded-xl border-2 border-dashed border-input/60 heading text-2xl text-input transition-opacity duration-500", honey && "opacity-0")}>
                  {number(lang, i + 1)}
                </span>
                <AnimatePresence initial={false}>
                  {honey && (
                    <m.div
                      key={p.key}
                      className="panel absolute inset-0 flex flex-col p-1.5 shadow-floating!"
                      initial={{ y: -28, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: -16, opacity: 0, transition: { duration: 0.25, ease: settle } }}
                      transition={{ duration: 0.65, ease: settle }}
                    >
                      <span {...roomProps(roomFor(honey))} className="room flex flex-1 items-end justify-center rounded-md pb-[8%]">
                        <Jar src={cutoutFor(honey.slug)!} alt={honey.name} sizes="(min-width: 1024px) 8rem, 17vw" eager className="w-[72%]" />
                      </span>
                      <span className="block truncate px-1 pt-1.5 pb-0.5 text-center text-xs font-bold md:text-sm">{honey.short}</span>
                      <button
                        type="button"
                        onClick={() => take(i)}
                        aria-label={t(`برداشتن ${honey.name}`, `Take ${honey.name} out`)}
                        className="absolute -end-1.5 -top-1.5 z-2 grid size-8 place-items-center rounded-full border bg-card shadow-lying transition-colors duration-300 after:absolute after:-inset-1.5 hover:bg-primary"
                      >
                        <X className="size-4" strokeWidth={2} />
                      </button>
                    </m.div>
                  )}
                </AnimatePresence>
              </li>
            );
          })}
        </ul>
        <div>
          <div className="flex min-h-10 flex-wrap items-baseline justify-between gap-x-4">
            <p aria-live="polite" className="font-bold">
              {full ? t("هر سه جا پر شد", "Your three") : chosen.length ? t(`${number(lang, PLACES - chosen.length)} جای خالی مانده`, `${PLACES - chosen.length} to go`) : t("سینی خالی است", "The tray is empty")}
            </p>
            {chosen.length > 0 && <LivePrice toman={total} className="heading text-2xl" />}
          </div>
          <Button
            size="lg"
            disabled={!full}
            className="mt-3 w-full"
            onClick={(e) => {
              const from = e.currentTarget.closest<HTMLElement>("[data-product]");
              // One line per honey, so the notice shows the right number.
              const wanted = new Map<CardProduct, number>();
              for (const h of chosen) wanted.set(h, (wanted.get(h) ?? 0) + 1);
              let added = 0;
              wanted.forEach((qty, h) => (added += addToCart(lang, h, sizeOf(h)!.id, qty, from)));
              if (added) setPlaces(Array(PLACES).fill(null));
            }}
          >
            {t("افزودن هر سه به سبد", "Add all three to cart")}
          </Button>
        </div>
      </div>
    </div>
  );
}
