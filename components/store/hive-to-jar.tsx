"use client";

import { AnimatePresence, motion } from "motion/react";
import { useId, useState } from "react";
import { cn } from "@/lib/utils";
import { settle } from "./motion";
import { Photo } from "./photo";

export type Step = { title: string; body: string; image: string; alt: string };

/** Four steps seen through a jar. Each one pours in over the last. */
export function HiveToJar({ steps, title, intro }: { steps: Step[]; title: string; intro: string }) {
  const [at, setAt] = useState(0);
  const id = useId();
  const step = steps[at];
  return (
    <div className="grid items-center gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] xl:gap-x-28">
      <div className="mx-auto w-full max-w-68 sm:max-w-80 lg:max-w-[27rem]" id={id}>
        <div aria-hidden className="mx-auto h-9 w-[92%] rounded-[10px] bg-[linear-gradient(#d8b083,#b98a58)] lg:h-13 lg:rounded-[14px]" />
        <div className="mx-auto h-2 w-[84%] bg-cream/20" aria-hidden />
        <div className="relative aspect-[0.94] overflow-hidden rounded-[26px_26px_44px_44px] bg-forest-deep shadow-[inset_0_0_0_3px_rgb(247_244_236/0.3)] lg:rounded-[34px_34px_60px_60px]">
          <AnimatePresence initial={false}>
            <motion.div
              key={step.image}
              className="absolute inset-0"
              initial={{ clipPath: "inset(100% 0% 0% 0%)" }}
              animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
              exit={{ opacity: 0.999 }}
              transition={{ duration: 0.75, ease: settle }}
            >
              <Photo src={step.image} alt={step.alt} sizes="(min-width: 1024px) 27rem, 20rem" />
            </motion.div>
          </AnimatePresence>
          <span aria-hidden className="absolute inset-0 rounded-[inherit] shadow-[inset_0_0_0_3px_rgb(247_244_236/0.28),inset_14px_0_18px_-12px_rgb(247_244_236/0.5)]" />
        </div>
      </div>

      <div>
        <h2 id="journey" className="text-d2">
          {title}
        </h2>
        <p className="mt-3 max-w-[48ch] text-lg text-muted-foreground">{intro}</p>
        <ol className="mt-7 border-t md:mt-10">
          {steps.map((s, i) => {
            const on = i === at;
            return (
              <li key={s.title} className="border-b">
                <button
                  type="button"
                  aria-expanded={on}
                  aria-controls={id}
                  onClick={() => setAt(i)}
                  className={cn("flex w-full items-baseline gap-4 py-4 text-start transition-colors", !on && "text-muted-foreground hover:text-foreground")}
                >
                  <span className={cn("grid size-8 shrink-0 self-center place-items-center rounded-full border border-input text-[0.9375rem] tabular-nums transition-colors", on && "border-gold bg-gold text-charcoal")}>
                    {i + 1}
                  </span>
                  <span className="font-heading text-d3">{s.title}</span>
                </button>
                <motion.div
                  initial={false}
                  animate={{ height: on ? "auto" : 0, opacity: on ? 1 : 0 }}
                  transition={{ duration: 0.32, ease: settle }}
                  className="overflow-hidden"
                  inert={!on}
                >
                  <p className="max-w-[52ch] pb-5 ps-12 leading-relaxed">{s.body}</p>
                </motion.div>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
