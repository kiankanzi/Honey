"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import ChapterRail from "@/components/reactbits/ChapterRail";
import { Button } from "@/components/ui/button";
import { months, roomProps, type Room } from "@/lib/honey";
import { cn } from "@/lib/utils";
import { Photo } from "./photo";

export type Season = {
  title: string;
  when: string;
  /** Place in the year, 0 to 12. */
  start: number;
  text: string;
  image: string;
  alt: string;
  slug: string | null;
  room: Room;
};

const monthAt = (v: number) => months[Math.min(11, Math.floor(v))];

/** The beekeeping year on one line. Drag along it, or step through what happens when. */
export function Year({ seasons, title, intro }: { seasons: Season[]; title: string; intro: string }) {
  // Opens at the first harvest: the most to see, with the year running on either side.
  const [time, setTime] = useState(() => seasons.find((s) => s.slug)?.start ?? 0);
  const at = seasons.reduce((found, s, i) => (s.start <= time + 0.001 ? i : found), 0);
  const now = seasons[at];
  return (
    <section aria-labelledby="year" {...roomProps(now.room)} className="room room-light room-shift [--light-x:28%]">
      <div className="shell section">
        <div className="grid gap-x-16 gap-y-3 lg:grid-cols-2 lg:items-end">
          <h2 id="year" className="text-d2">
            {title}
          </h2>
          <p className="max-w-[52ch] text-lg leading-relaxed text-muted-foreground lg:justify-self-end">{intro}</p>
        </div>

        <div className="mt-8 grid gap-x-14 gap-y-6 md:mt-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-center">
          <div className="jar-shape relative aspect-4/3 overflow-hidden bg-[color-mix(in_srgb,var(--foreground)_12%,transparent)] sm:aspect-16/9 lg:aspect-[1.5]">
            <AnimatePresence initial={false}>
              <motion.div key={now.title} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0.999 }} transition={{ duration: 0.4 }}>
                <Photo src={now.image} alt={now.alt} sizes="(min-width: 1024px) 50rem, 100vw" />
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-5 lg:order-last lg:col-span-2 lg:mt-4">
            <div>
              <ChapterRail
                bare
                chapters={seasons}
                duration={12}
                value={time}
                onChange={setTime}
                step={0.25}
                snap
                format={monthAt}
                accentColor="var(--foreground)"
                inkColor="var(--foreground)"
                surfaceColor="var(--wall)"
                height={10}
                thumbSize={22}
                previewWidth={170}
                ariaLabel="Time of year"
              />
              <div aria-hidden className="grid grid-cols-12 text-sm text-muted-foreground">
                {months.map((m, i) => (
                  <span key={m} className={cn("transition-colors duration-200", Math.min(11, Math.floor(time)) === i && "font-medium text-foreground")}>
                    <span className="sm:hidden">{m[0]}</span>
                    <span className="max-sm:hidden">{m.slice(0, 3)}</span>
                  </span>
                ))}
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="icon-lg" className="rounded-full max-md:size-11" aria-label="Earlier in the year" disabled={at === 0} onClick={() => setTime(seasons[at - 1].start)}>
                <ArrowLeft strokeWidth={1.5} />
              </Button>
              <Button variant="outline" size="icon-lg" className="rounded-full max-md:size-11" aria-label="Later in the year" disabled={at === seasons.length - 1} onClick={() => setTime(seasons[at + 1].start)}>
                <ArrowRight strokeWidth={1.5} />
              </Button>
            </div>
          </div>
          <div aria-live="polite" className="relative min-h-68 lg:min-h-80">
            <AnimatePresence initial={false} mode="popLayout">
              <motion.div key={now.title} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: 0.1 } }}>
                <p className="text-lg text-muted-foreground">{now.when}</p>
                <h3 className="mt-1 text-d2">{now.title}</h3>
                <p className="mt-4 max-w-[48ch] text-lg leading-relaxed text-pretty">{now.text}</p>
                {now.slug && (
                  <Link href={`/shop/${now.slug}`} className="textlink mt-5 inline-block py-1">
                    See the honey
                  </Link>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
