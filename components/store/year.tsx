"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { Season } from "@/lib/data/story";
import { months, roomProps } from "@/lib/honey";
import { cn } from "@/lib/utils";
import { Edge } from "./edge";
import { Link, useLang, useTwo } from "./lang";
import { settle } from "./motion";
import { Photo } from "./photo";

const angle = (at: number) => (at / 12) * 360;
/** A point on a circle, in per cent of its box, with the year starting at the top. */
const spot = (deg: number, radius: number) => ({ left: `${50 + radius * Math.sin((deg * Math.PI) / 180)}%`, top: `${50 - radius * Math.cos((deg * Math.PI) / 180)}%` });

/** The beekeeping year as a wheel. Press a month or a drop, and the light changes to what's happening then. */
export function Year({ seasons, title, intro }: { seasons: Season[]; title: string; intro: string }) {
  const lang = useLang();
  const t = useTwo();
  // Opens at the first harvest: the most to see, with the year running on either side.
  const [at, setAt] = useState(() => Math.max(0, seasons.findIndex((s) => s.slug)));
  // Kept as a running total, so the drop takes the short way round instead of going back.
  const [turn, setTurn] = useState(() => angle(seasons[at].start));
  const now = seasons[at];
  const go = (to: number) => {
    const next = (to + seasons.length) % seasons.length;
    setTurn(turn + (((angle(seasons[next].start) - turn) % 360) + 540) % 360 - 180);
    setAt(next);
  };
  /** What is going on in a month: the last thing that began, or what was left of last year. */
  const during = (month: number) => {
    const found = seasons.findLastIndex((s) => s.start < month + 1);
    return found < 0 ? seasons.length - 1 : found;
  };

  return (
    <section aria-labelledby="year" {...roomProps(now.room)} className="room room-shift relative pt-10 pb-[clamp(7rem,13vw,13rem)] md:pt-16">
      <Edge at="top" shape="dome" className="text-(--wall)" />
      <div className="shell grid items-center gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div>
          <h2 id="year" className="text-d4 text-muted-foreground">
            {title}
          </h2>
          <div aria-live="polite" className="relative mt-2 lg:min-h-[23rem]">
            <AnimatePresence initial={false} mode="popLayout">
              <motion.div key={now.title} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: 0.14 } }} transition={{ duration: 0.6, ease: settle }}>
                <h3 className="text-d1">{now.title}</h3>
                <p className="mt-2 text-xl">{now.when}</p>
                <p className="mt-4 max-w-[48ch] text-lg text-pretty text-muted-foreground">{now.text}</p>
                {now.slug && (
                  <Link href={`/shop/${now.slug}`} className="textlink mt-4 inline-block py-1 text-lg font-medium">
                    {t("این عسل را ببینید", "See the honey")}
                  </Link>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="mt-6 flex items-center gap-2.5">
            <Button variant="outline" size="icon-lg" aria-label={t("پیش از این", "Earlier in the year")} onClick={() => go(at - 1)}>
              <ArrowLeft className="flip" strokeWidth={1.5} />
            </Button>
            <Button variant="outline" size="icon-lg" aria-label={t("پس از این", "Later in the year")} onClick={() => go(at + 1)}>
              <ArrowRight className="flip" strokeWidth={1.5} />
            </Button>
          </div>
          <p className="mt-8 max-w-[46ch] text-pretty text-muted-foreground max-lg:hidden">{intro}</p>
        </div>

        <div className="relative mx-auto aspect-square w-full max-w-[46rem]">
          <span aria-hidden className="absolute inset-[9.5%] rounded-full border-[0.4rem] border-[color-mix(in_srgb,var(--foreground)_16%,transparent)]" />
          <div className="absolute inset-[16%] overflow-hidden rounded-full bg-(--glow)">
            <AnimatePresence initial={false}>
              <motion.div key={now.image} className="absolute inset-0" initial={{ opacity: 0, scale: 1.08 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0.999 }} transition={{ duration: 0.9, ease: settle }}>
                <Photo src={now.image} alt={now.alt} sizes="(min-width: 1024px) 32rem, 68vw" />
              </motion.div>
            </AnimatePresence>
          </div>
          {seasons.map((s, i) => (
            <button
              key={s.title}
              type="button"
              aria-label={`${s.title}${t("، ", ", ")}${s.when}`}
              aria-current={i === at ? "step" : undefined}
              onClick={() => go(i)}
              style={spot(angle(s.start), 40)}
              className="group absolute z-1 -mt-5 -ml-5 grid size-10 place-items-center rounded-full"
            >
              <span className={cn("block size-4 rounded-full bg-(--wall) ring-[3px] ring-(--foreground) transition-[scale] duration-400 ease-settle group-hover:scale-125", i === at && "opacity-0")} />
            </button>
          ))}
          <motion.span aria-hidden className="pointer-events-none absolute inset-[10%] z-2" initial={false} animate={{ rotate: turn }} transition={{ duration: 1, ease: settle }}>
            <span className="absolute -top-5 left-1/2 -ml-5 block size-10 rotate-[225deg] rounded-[14%_50%_50%_50%] border-4 border-milk bg-honey shadow-[-4px_-4px_14px_-3px_rgb(51_32_15/0.6)]" />
          </motion.span>
          {months[lang].map((m, i) => (
            <button
              key={m}
              type="button"
              onClick={() => go(during(i))}
              style={spot(angle(i + 0.5), 47.5)}
              className={cn(
                "absolute -translate-x-1/2 -translate-y-1/2 rounded-full px-1.5 py-1.5 text-sm leading-none whitespace-nowrap transition-[color,opacity] duration-300 hover:opacity-100 md:text-base",
                Math.min(11, Math.floor(now.start)) === i ? "font-bold" : "opacity-70",
              )}
            >
              {lang === "en" ? (
                <>
                  <span aria-hidden>{m.slice(0, 3)}</span>
                  <span className="sr-only">{m}</span>
                </>
              ) : (
                m
              )}
            </button>
          ))}
        </div>
        <p className="max-w-[46ch] text-pretty text-muted-foreground lg:hidden">{intro}</p>
      </div>
      <Edge shape="swell" className="text-glaze" />
    </section>
  );
}
