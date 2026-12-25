"use client";

import { motion, MotionConfig, useReducedMotion } from "motion/react";

/** The site's one curve, shared with --ease-settle in globals.css. */
export const settle = [0.2, 0.7, 0.2, 1] as const;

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
  const still = useReducedMotion();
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
