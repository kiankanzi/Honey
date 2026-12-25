"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { Photo } from "./photo";

export type Place = { slug: string; name: string; when: string; text: string; image: string; alt: string };

/** The places the honeys come from, side by side. Open one and it takes the room it needs. */
export function Origins({ places }: { places: Place[] }) {
  const [open, setOpen] = useState(0);
  return (
    <ul className="flex h-[38rem] flex-col gap-2 md:gap-3 lg:h-[36rem] lg:flex-row">
      {places.map((p, i) => {
        const on = i === open;
        return (
          <li
            key={p.slug}
            style={{ flexGrow: on ? 7 : 1 }}
            className="group relative min-h-0 min-w-0 basis-0 overflow-hidden rounded-2xl bg-charcoal text-cream transition-[flex-grow] duration-600 ease-settle motion-reduce:transition-none"
          >
            <Photo
              src={p.image}
              alt={on ? p.alt : ""}
              sizes="(min-width: 1024px) 60vw, 100vw"
              className={cn("transition-opacity duration-300", on ? "opacity-100" : "opacity-65 group-hover:opacity-85")}
            />
            <span aria-hidden className="absolute inset-0 bg-linear-to-t from-charcoal/95 via-charcoal/62 via-45% to-transparent to-90%" />
            <button
              type="button"
              aria-expanded={on}
              onClick={() => setOpen(i)}
              className={cn("absolute inset-0 z-1 rounded-2xl text-start -outline-offset-4! focus-visible:outline-cream!", on && "cursor-default")}
            >
              <span className="sr-only">
                {p.name}, {p.when}
              </span>
            </button>
            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-2 p-4 md:p-6 lg:p-7">
              <p className={cn("text-[0.9375rem] text-cream/85 max-lg:absolute max-lg:end-5 max-lg:bottom-5", on ? "max-lg:static max-lg:mb-1" : "lg:hidden")}>{p.when}</p>
              <h3 className={cn("font-heading leading-tight", on ? "text-d2" : "text-[1.375rem] lg:rotate-180 lg:text-[1.75rem] lg:[writing-mode:vertical-rl]")}>{p.name}</h3>
              <AnimatePresence initial={false}>
                {on && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1, transition: { delay: 0.28, duration: 0.3 } }}
                    exit={{ opacity: 0, height: 0, transition: { duration: 0.1 } }}
                    className="overflow-hidden"
                  >
                    <p className="mt-3 max-w-[54ch] text-base leading-relaxed text-pretty lg:w-[min(54ch,38vw)]">{p.text}</p>
                    <Link href={`/shop/${p.slug}`} className="textlink pointer-events-auto mt-4 inline-block py-1">
                      See the honey
                    </Link>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
