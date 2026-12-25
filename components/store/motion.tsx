"use client";

import { useSyncExternalStore } from "react";
import { motion, MotionConfig } from "motion/react";

/** The site's one curve, shared with --ease-settle in globals.css. */
export const settle = [0.2, 0.7, 0.2, 1] as const;

const query = "(prefers-reduced-motion: reduce)";
const watch = (changed: () => void) => {
  const list = matchMedia(query);
  list.addEventListener("change", changed);
  return () => list.removeEventListener("change", changed);
};

/** Whether this device asks for less motion. The server can't know, so it's asked again once the page is live. */
export const useStill = () => useSyncExternalStore(watch, () => matchMedia(query).matches, () => false);

/** Anyone who has asked their device for less motion gets changes without the movement. */
export function Motion({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user" transition={{ duration: 0.35, ease: settle }}>
      {children}
    </MotionConfig>
  );
}

/** Opens and closes in place. What's inside stays in the document, so a form keeps what was typed. */
export function Fold({ open, children, className }: { open: boolean; children: React.ReactNode; className?: string }) {
  const still = useStill();
  return (
    <motion.div
      initial={false}
      animate={open ? { height: "auto", opacity: 1, transitionEnd: { overflow: "visible" } } : { height: 0, opacity: 0, overflow: "hidden" }}
      transition={{ duration: still ? 0 : 0.36, ease: settle }}
      inert={!open}
      className={className}
    >
      {children}
    </motion.div>
  );
}
