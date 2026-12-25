"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { Season } from "@/lib/data/story";
import { months } from "@/lib/honey";
import { cn } from "@/lib/utils";
import { Go } from "./heading";
import { Link, useLang, useTwo } from "./lang";
import { settle } from "./motion";
import { Photo } from "./photo";

/** The beekeeping year as twelve months to press. The ones a season runs through are filled, and the card shows what happens then. */
export function Year({ seasons }: { seasons: Season[] }) {
  const lang = useLang();
  const t = useTwo();
  // Opens at the first harvest: the most to see, with the year running on either side.
  const [at, setAt] = useState(() => Math.max(0, seasons.findIndex((s) => s.slug)));
  const now = seasons[at];
  const go = (to: number) => setAt((to + seasons.length) % seasons.length);
  /** What is going on in a month: the last thing that began, or what was left of last year. */
  const during = (month: number) => {
    const found = seasons.findLastIndex((s) => s.start < month + 1);
    return found < 0 ? seasons.length - 1 : found;
  };

  return (
    <div className="panel p-2.5 shadow-floating!">
      <div role="group" aria-label={t("ماه‌های سال", "Months of the year")} className="grid grid-cols-6 gap-1 rounded-md bg-muted p-1 lg:grid-cols-12">
        {months[lang].map((m, i) => {
          const on = during(i) === at || Math.min(11, Math.floor(now.start)) === i;
          return (
            <button
              key={m}
              type="button"
              aria-pressed={on}
              onClick={() => setAt(during(i))}
              className={cn("h-11 rounded-[9px] px-0.5 text-[0.8125rem] font-semibold transition-colors duration-500 ease-settle md:text-[0.9375rem]", on ? "bg-primary" : "hover:bg-accent")}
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
          );
        })}
      </div>

      <div className="mt-2.5 grid lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <div className="relative aspect-[1.5] overflow-hidden rounded-md bg-secondary lg:aspect-auto lg:min-h-[27rem]">
          <AnimatePresence initial={false}>
            <m.div key={now.image} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0.999 }} transition={{ duration: 0.7, ease: settle }}>
              <Photo src={now.image} alt={now.alt} sizes="(min-width: 1024px) 42rem, calc(100vw - 3.25rem)" />
            </m.div>
          </AnimatePresence>
        </div>
        <div className="flex flex-col px-2.5 pt-5 pb-2.5 lg:px-9 lg:py-8">
          <div aria-live="polite" className="relative my-auto min-h-[15rem] lg:min-h-0">
            <AnimatePresence initial={false} mode="popLayout">
              <m.div key={now.title} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: 0.14 } }} transition={{ duration: 0.6, ease: settle }}>
                <p className="font-bold text-brand">{now.when}</p>
                <h3 className="mt-1 text-d2">{now.title}</h3>
                <p className="mt-2 max-w-[48ch] text-[1.0625rem] text-pretty text-muted-foreground">{now.text}</p>
                {now.slug && (
                  <Link href={`/shop/${now.slug}`} className="group mt-3 inline-flex items-center gap-2 py-1.5 font-bold text-brand">
                    {t("این عسل را ببینید", "See the honey")}
                    <Go />
                  </Link>
                )}
              </m.div>
            </AnimatePresence>
          </div>
          <div className="mt-5 flex items-center gap-2">
            <Button variant="outline" size="icon-lg" aria-label={t("پیش از این", "Earlier in the year")} onClick={() => go(at - 1)}>
              <ArrowLeft className="flip" strokeWidth={2} />
            </Button>
            <Button variant="outline" size="icon-lg" aria-label={t("پس از این", "Later in the year")} onClick={() => go(at + 1)}>
              <ArrowRight className="flip" strokeWidth={2} />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
