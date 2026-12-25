"use client";

import { motion, useScroll, useSpring, useTransform } from "motion/react";
import { useRef } from "react";
import { number } from "@/lib/i18n";
import { useLang } from "./lang";

/** The method. A thread of honey runs down beside the steps as far as you've read. */
export function Steps({ steps }: { steps: string[] }) {
  const lang = useLang();
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.62", "end 0.62"] });
  const run = useSpring(scrollYProgress, { visualDuration: 0.3, bounce: 0 });
  const top = useTransform(run, (v) => `${v * 100}%`);
  return (
    <ol ref={ref} className="relative mt-8 max-w-[44rem] ps-14 md:mt-12 md:ps-28">
      <span aria-hidden className="absolute inset-y-2 start-3 w-1.5 rounded-full bg-wax md:start-8">
        <motion.span className="absolute inset-0 origin-top rounded-full bg-honey" style={{ scaleY: run }} />
        <motion.span className="absolute start-1/2 -mt-3 block" style={{ top }}>
          <span className="block size-6 rounded-[14%_50%_50%_50%] bg-honey ltr:-translate-x-1/2 ltr:rotate-45 rtl:translate-x-1/2 rtl:rotate-45" />
        </motion.span>
      </span>
      {steps.map((step, i) => (
        <li key={i} data-reveal className="pb-10 last:pb-2 md:pb-16">
          <span className="block heading text-d2 leading-none! text-amber-ink">{number(lang, i + 1)}</span>
          <p className="mt-3 text-lg leading-[2] md:text-xl md:leading-[2] ltr:leading-[1.65]!">{step}</p>
        </li>
      ))}
    </ol>
  );
}
