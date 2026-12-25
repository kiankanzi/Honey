"use client";

import { motion, useScroll } from "motion/react";
import { useRef } from "react";

/** Wraps an article and shows how far through it you are, under the header. */
export function ReadingLine({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  return (
    <div ref={ref}>
      <motion.div aria-hidden className="fixed inset-x-0 top-(--header-h) z-30 h-[3px] origin-left bg-gold" style={{ scaleX: scrollYProgress }} />
      {children}
    </div>
  );
}
