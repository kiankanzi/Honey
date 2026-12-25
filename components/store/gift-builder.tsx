"use client";

import { Plus, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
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
    <div data-product className="min-w-0">
      <div className="relative mx-auto max-w-[46rem]">
        {/* The tray: a copper oval seen a little from above, with a raised rim. */}
        <span aria-hidden className="absolute inset-x-0 bottom-[-9%] h-[44%] rounded-[50%] bg-[linear-gradient(#f3c25f,#b9721c)] shadow-[0_50px_60px_-34px_rgb(10_40_38/0.85)]" />
        <span aria-hidden className="absolute inset-x-[2.5%] bottom-[-5%] h-[37%] rounded-[50%] bg-[radial-gradient(ellipse_at_50%_30%,#f0b950,#cf8d2a)]" />
        <ul className="relative grid grid-cols-3 gap-[2%] px-[12%] pt-4">
          {places.map((p, i) => {
            const honey = p && honeys.find((h) => h.id === p.id);
            return (
              <li key={i} className={cn("relative aspect-[0.87]", i === 1 && "translate-y-[7%]")}>
                <span aria-hidden className={cn("absolute inset-x-0 bottom-[4%] block transition-opacity duration-500", honey ? "opacity-0" : "opacity-15")}>
                  <Jar src={cutoutFor(honeys[0].slug)!} sizes="13rem" flies={false} className="brightness-0" />
                </span>
                <span
                  aria-hidden
                  className={cn("absolute inset-x-[6%] bottom-[-1%] grid h-[23%] place-items-center rounded-[50%] border-2 border-dashed border-[#6b3f0c]/45 heading text-[#6b3f0c]/70 transition-opacity duration-500", honey && "opacity-0")}
                >
                  {number(lang, i + 1)}
                </span>
                <AnimatePresence initial={false}>
                  {honey && (
                    <motion.div
                      key={p.key}
                      className="absolute inset-0"
                      initial={{ y: "-38%", opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: "-26%", opacity: 0, transition: { duration: 0.28, ease: settle } }}
                      transition={{ duration: 0.75, ease: settle, opacity: { duration: 0.25 } }}
                    >
                      <Jar src={cutoutFor(honey.slug)!} alt={honey.name} sizes="(min-width: 1024px) 13rem, 28vw" className="absolute inset-x-0 bottom-[4%]" />
                      <button
                        type="button"
                        onClick={() => take(i)}
                        aria-label={t(`برداشتن ${honey.name}`, `Take ${honey.name} out`)}
                        className="absolute -end-1 -top-1 z-2 grid size-9 place-items-center rounded-full bg-milk text-bark shadow-[0_4px_12px_rgb(10_40_38/0.4)] transition-colors duration-300 after:absolute after:-inset-1.5 hover:bg-honey md:size-10"
                      >
                        <X className="size-4.5" strokeWidth={1.75} />
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="relative mt-20 flex flex-wrap items-center justify-center gap-x-7 gap-y-3 md:mt-24">
        <p aria-live="polite" className="text-lg">
          {full ? t("هر سه جا پر شد", "Your three") : chosen.length ? t(`${number(lang, PLACES - chosen.length)} جای خالی مانده`, `${PLACES - chosen.length} to go`) : t("سه شیشه بچینید", "Choose three jars")}
          {chosen.length > 0 && (
            <>
              {t("، ", ", ")}
              <span className="font-semibold">
                <LivePrice toman={total} />
              </span>
            </>
          )}
        </p>
        <Button
          size="lg"
          disabled={!full}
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

      <ul aria-label={t("عسل‌ها", "Honeys to choose from")} className="no-scrollbar -mx-5 mt-9 flex snap-x scroll-px-5 gap-4 overflow-x-auto px-5 pb-1 md:mx-0 md:mt-12 md:grid md:grid-cols-6 md:gap-6 md:px-0">
        {honeys.map((h, i) => {
          const size = sizeOf(h);
          const times = chosen.filter((c) => c.id === h.id).length;
          return (
            <li key={h.id} className={cn("w-30 shrink-0 snap-start md:w-auto", i % 2 === 1 && "md:mt-6")}>
              <button
                type="button"
                disabled={full || !size}
                onClick={() => put(h.id)}
                aria-label={
                  size
                    ? t(`گذاشتن ${h.name}، ${size.label}، ${money(lang, size.price)}${times ? `. ${number(lang, times)} تا گذاشته‌اید` : ""}`, `Put ${h.name} in, ${size.label}, ${money(lang, size.price)}${times ? `. ${times} chosen` : ""}`)
                    : t(`${h.name}، تمام شده`, `${h.name}, sold out`)
                }
                className="group w-full text-center disabled:cursor-default"
              >
                <span className="relative block">
                  <span
                    {...roomProps(roomFor(h))}
                    className={cn("room room-light flex aspect-square items-end justify-center overflow-hidden pb-[9%] transition-opacity duration-400", ["pebble", "pebble-2", "pebble-3", "pebble-4"][i % 4], full && !times && "opacity-50")}
                  >
                    <Jar src={cutoutFor(h.slug)!} sizes="8rem" flies={false} className="w-[62%] transition-transform duration-600 ease-settle group-enabled:group-hover:-translate-y-2" />
                  </span>
                  <span aria-hidden className={cn("absolute end-[4%] bottom-[2%] grid size-9 place-items-center rounded-full bg-milk text-bark shadow-[0_6px_14px_-4px_rgb(10_40_38/0.6)] transition-[background-color,opacity] duration-300 group-enabled:group-hover:bg-honey", times > 0 && "bg-honey", (full || !size) && !times && "opacity-0")}>
                    {times > 0 ? <span className="font-semibold">{number(lang, times)}</span> : <Plus className="size-4.5" strokeWidth={1.75} />}
                  </span>
                </span>
                <span className="mt-3 block leading-snug font-medium">{h.short}</span>
                <span className="mt-0.5 block text-sm leading-relaxed text-muted-foreground">{size ? money(lang, size.price) : t("تمام شده", "Sold out")}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
