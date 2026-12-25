"use client";

import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect } from "react";

/*
 * Where the visitor was last, and the <main> it was shown in. These live outside the component,
 * because a change of language puts a new one in place.
 */
let here = "";
let frame: Element | undefined;
/** Whether the browser has just moved the page itself, as phones do when going back with a swipe. */
let swiped = false;

/** Whether React is already blending the two pages. */
function blending() {
  try {
    return document.documentElement.matches(":active-view-transition");
  } catch {
    return false;
  }
}

/** Brings a running change to its end at once, and then goes on. */
function settle(then: () => void, frames = 90) {
  if (!frames || !blending()) return then();
  for (const a of document.getAnimations()) if ((a.effect as KeyframeEffect | null)?.pseudoElement?.startsWith("::view-transition")) a.finish();
  requestAnimationFrame(() => settle(then, frames - 1));
}

/**
 * While two pages are blended, the browser doesn't let a press through to either of them, or to the
 * header. So a press ends the change, and still does what it was meant to. The second press of a
 * double click is no such press: it was meant for the page that has just left.
 */
function followPresses() {
  let last = { x: 0, y: 0, at: -Infinity };
  let turn = 0;
  let again = false;
  let missed = false;
  const down = (e: PointerEvent) => {
    again = e.timeStamp - last.at < 500 && Math.hypot(e.clientX - last.x, e.clientY - last.y) < 24;
    last = { x: e.clientX, y: e.clientY, at: e.timeStamp };
    missed = !again && blending();
    turn++;
    if (missed) settle(() => {});
  };
  const click = (e: MouseEvent) => {
    // It may also have begun just before the change, and ended in it.
    const lost = !again && (missed || blending()) && (e.target === document.body || e.target === document.documentElement);
    missed = false;
    if (!lost) return;
    const mine = turn;
    settle(() => {
      // Pressed something else in the meantime: that's what counts.
      if (mine !== turn) return;
      const meant = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>("a, button, label, summary, input, select, textarea");
      meant?.focus({ preventScroll: true });
      meant?.dispatchEvent(new MouseEvent("click", e));
    });
  };
  window.addEventListener("pointerdown", down, true);
  window.addEventListener("click", click, true);
  return () => {
    window.removeEventListener("pointerdown", down, true);
    window.removeEventListener("click", click, true);
  };
}

/**
 * Lets a page fade in wherever React doesn't animate the change itself: Back and Forward, the other
 * language, the admin area, and browsers without view transitions. Only opacity moves, so the place
 * the visitor had scrolled to is kept, and the page can be used from the first frame.
 */
export function Arrivals() {
  const path = usePathname();

  useEffect(followPresses, []);

  useEffect(() => {
    const note = (e: PopStateEvent) => {
      swiped = e.hasUAVisualTransition;
    };
    // The new page is put in place while this event is still going round, so this has to hear it first.
    window.addEventListener("popstate", note, true);
    return () => window.removeEventListener("popstate", note, true);
  }, []);

  useLayoutEffect(() => {
    const [from, before, moved] = [here, frame, swiped];
    here = location.pathname;
    frame = [...document.querySelectorAll("main")].find((m) => m.checkVisibility());
    swiped = false;
    if (!from || from === here) return;
    // The page arrives as a whole: its own entrances were for the start of a visit, and what was left open doesn't open again.
    for (const a of frame?.getAnimations({ subtree: true }) ?? []) if (a instanceof CSSAnimation && a.effect?.getComputedTiming().endTime !== Infinity) a.finish();
    if (blending()) {
      // A menu that is closing leaves with the old page. If it were taken away halfway, the browser would cut the change short.
      document.querySelectorAll('[data-slot^="sheet-"][data-state="closed"], [data-slot^="dialog-"][data-state="closed"]').forEach((el) => el.animate({ display: ["none", "none"] }, 1000));
      return;
    }
    if (moved || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // What's around the page stays, unless it was replaced as well.
    (frame && (!before || frame === before) ? frame : document.body)?.animate({ opacity: [0.3, 1] }, { duration: 240, easing: "ease-out" });
  }, [path]);

  return null;
}
