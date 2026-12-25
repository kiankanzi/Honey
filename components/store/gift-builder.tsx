"use client";

import { X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { CardProduct } from "@/lib/card";
import { cutoutFor, roomFor, roomProps, shortName, tasteOf } from "@/lib/honey";
import { money } from "@/lib/format";
import { cn } from "@/lib/utils";
import { addToCart } from "./add-button";
import { Jar } from "./jar";
import { LivePrice } from "./price";

const PLACES = 3;
const sizeOf = (p: CardProduct) => p.variants.find((v) => v.stock > 0);

/** Fill three places with any honeys you like, then put all three in the cart at once. */
export function GiftBuilder({ honeys }: { honeys: CardProduct[] }) {
  const [places, setPlaces] = useState<({ id: string; key: number } | null)[]>(() => Array(PLACES).fill(null));
  const [count, setCount] = useState(0);
  const chosen = places.flatMap((p) => (p ? honeys.filter((h) => h.id === p.id) : []));
  const total = chosen.reduce((sum, h) => sum + (sizeOf(h)?.priceCents ?? 0), 0);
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
      <div className="relative mx-auto max-w-[44rem] px-[4%] pt-6 md:pt-10">
        <ul className="relative z-1 grid grid-cols-3 gap-[3%] px-[3%]">
          {places.map((p, i) => {
            const honey = p && honeys.find((h) => h.id === p.id);
            return (
              <li key={i} className="relative aspect-[0.87]">
                <span
                  aria-hidden
                  className={cn(
                    "absolute inset-x-[4%] top-[2%] bottom-0 grid place-items-center rounded-[14px_14px_28px_28px] border-2 border-dashed border-cream/30 font-heading text-3xl text-cream/45 transition-opacity duration-300",
                    honey && "opacity-0",
                  )}
                >
                  {i + 1}
                </span>
                <AnimatePresence initial={false}>
                  {honey && (
                    <motion.div
                      key={p.key}
                      className="absolute inset-0"
                      initial={{ y: "-45%", opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: "-30%", opacity: 0, transition: { duration: 0.2 } }}
                      transition={{ type: "spring", duration: 0.6, bounce: 0.18, opacity: { duration: 0.15 } }}
                    >
                      <Jar src={cutoutFor(honey.slug)!} alt={honey.name} sizes="(min-width: 1024px) 14rem, 30vw" className="absolute inset-x-0 bottom-0" />
                      <button
                        type="button"
                        onClick={() => take(i)}
                        aria-label={`Take ${honey.name} out`}
                        className="absolute end-0 -top-2 z-2 grid size-8 place-items-center after:absolute after:-inset-1.5 md:size-10 rounded-full bg-cream text-charcoal shadow-[0_2px_8px_rgb(0_0_0/0.25)] transition-colors hover:bg-ivory"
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
        {/* The front of the crate stands in front of the jars. */}
        <div aria-hidden className="relative z-2 -mt-[9%] h-14 rounded-[10px_10px_22px_22px] bg-[linear-gradient(#caa071,#ae7e4c)] shadow-[0_24px_30px_-18px_rgb(0_0_0/0.6)] sm:h-26">
          <span className="absolute inset-x-0 top-1/2 h-px bg-charcoal/25" />
          <span className="absolute inset-x-0 top-[calc(50%+1px)] h-px bg-cream/25" />
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 md:mt-8">
        <p aria-live="polite" className="text-lg">
          {full ? "Your three" : chosen.length ? `${chosen.length} of ${PLACES} chosen` : `Choose ${PLACES} jars`}
          {chosen.length > 0 && (
            <>
              {", "}
              <LivePrice cents={total} />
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
            wanted.forEach((qty, h) => (added += addToCart(h, sizeOf(h)!.id, qty, from)));
            if (added) setPlaces(Array(PLACES).fill(null));
          }}
        >
          Add all three to cart
        </Button>
      </div>

      <ul aria-label="Honeys to choose from" className="no-scrollbar -mx-5 mt-7 flex snap-x scroll-px-5 gap-3 overflow-x-auto px-5 pb-1 md:mx-0 md:mt-10 md:grid md:grid-cols-6 md:px-0">
        {honeys.map((h) => {
          const size = sizeOf(h);
          const times = chosen.filter((c) => c.id === h.id).length;
          return (
            <li key={h.id} className="w-32 shrink-0 snap-start md:w-auto">
              <button
                type="button"
                disabled={full || !size}
                onClick={() => put(h.id)}
                aria-label={size ? `Put ${h.name} in, ${size.label}, ${money(size.priceCents)}${times ? `. ${times} chosen` : ""}` : `${h.name}, sold out`}
                className="group w-full text-start disabled:cursor-default"
              >
                <span
                  {...roomProps(roomFor(h))}
                  className={cn("room room-light relative flex aspect-square items-end justify-center overflow-hidden rounded-[12px_12px_28px_28px] pb-[10%] transition-opacity duration-200", full && !times && "opacity-55")}
                >
                  <Jar src={cutoutFor(h.slug)!} sizes="8rem" flies={false} className="w-[62%] transition-transform duration-300 ease-settle group-enabled:group-hover:-translate-y-1.5" />
                  {times > 0 && <span className="absolute start-2 top-2 grid size-7 place-items-center rounded-full bg-primary text-sm text-primary-foreground tabular-nums">{times}</span>}
                </span>
                <span className="mt-2.5 block leading-tight font-medium">{shortName(h.name)}</span>
                <span className="mt-0.5 block text-sm text-muted-foreground">{{ mild: "Pale and mild", round: "Amber and round", bold: "Dark and bold" }[tasteOf(h.pfund!)]}</span>
                <span className="mt-0.5 block text-sm text-muted-foreground tabular-nums">{size ? `${money(size.priceCents)}, ${size.label}` : "Sold out"}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
