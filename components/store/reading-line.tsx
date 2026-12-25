"use client";

import { motion, useScroll } from "motion/react";
import { useRef } from "react";

/** Wraps an article and shows how far through it you are, as a thread of honey along the top of the screen. */
export function ReadingLine({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  return (
    <div ref={ref}>
      <motion.div aria-hidden className="fixed inset-x-0 top-0 z-[55] h-1.5 rounded-e-full bg-honey ltr:origin-left rtl:origin-right" style={{ scaleX: scrollYProgress }} />
      {children}
    </div>
  );
}
