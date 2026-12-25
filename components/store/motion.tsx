"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { LazyMotion, MotionConfig } from "motion/react";
import * as m from "motion/react-m";
import { rolling } from "./price";

/** The site's one curve, shared with --ease-settle in globals.css. */
export const settle = [0.16, 1, 0.3, 1] as const;

const query = "(prefers-reduced-motion: reduce)";
const watch = (changed: () => void) => {
  const list = matchMedia(query);
  list.addEventListener("change", changed);
  return () => list.removeEventListener("change", changed);
};

/** Whether this device asks for less motion. The server can't know, so it's asked again once the page is live. */
export const useStill = () => useSyncExternalStore(watch, () => matchMedia(query).matches, () => false);

/**
 * The part of the animation library that moves things. The page can be read and used without it, so it
 * comes beside the page and not in front of it. The loading screen waits for it.
 */
export const moves = () => Promise.all([import("./moves"), rolling()]).then(([x]) => x.default);

/** Anyone who has asked their device for less motion gets changes without the movement. */
export function Motion({ children }: { children: React.ReactNode }) {
  return (
    <LazyMotion features={moves} strict>
      <MotionConfig reducedMotion="user" transition={{ duration: 0.35, ease: settle }}>
        {children}
      </MotionConfig>
    </LazyMotion>
  );
}

/**
 * For the layoutId of a highlight that slides within a page. It's another number each time the page is
 * shown, because the library loses track of a page that was put away, and the highlight would come
 * flying in from far below when someone goes back.
 */
export function useShowing() {
  const [showing, setShowing] = useState(0);
  useEffect(() => () => setShowing((n) => n + 1), []);
  return showing;
}

/** Opens and closes in place. What's inside stays in the document, so a form keeps what was typed. */
export function Fold({ open, children, className }: { open: boolean; children: React.ReactNode; className?: string }) {
  const still = useStill();
  return (
    <m.div
      initial={false}
      animate={open ? { height: "auto", opacity: 1, transitionEnd: { overflow: "visible" } } : { height: 0, opacity: 0, overflow: "hidden" }}
      transition={{ duration: still ? 0 : 0.36, ease: settle }}
      inert={!open}
      className={className}
    >
      {children}
    </m.div>
  );
}
