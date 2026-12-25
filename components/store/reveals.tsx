"use client";

import { useEffect } from "react";

const calm = "cubic-bezier(0.16, 1, 0.3, 1)";

/**
 * Brings [data-reveal] elements to rest as they're scrolled into view, once each. One observer for
 * the whole shop. An element that starts below the fold is held at the first frame of an animation
 * and let go when it arrives, so nothing is written to the page itself. Whatever is on screen when
 * this starts stays put, and without scripts, or with less motion asked for, everything is simply there.
 */
export function Reveals() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const held = new Map<Element, Animation[]>();
    const known = new WeakSet<Element>();
    const seen = new IntersectionObserver(
      (entries) => {
        for (const e of entries)
          if (e.isIntersecting) {
            held.get(e.target)?.forEach((a) => a.play());
            held.delete(e.target);
            seen.unobserve(e.target);
          }
      },
      { rootMargin: "0px 0px -9% 0px" },
    );
    const hold = (el: HTMLElement) => {
      if (known.has(el)) return;
      known.add(el);
      const delay = (Number(getComputedStyle(el).getPropertyValue("--i")) || 0) * 70;
      const moves = [
        el.animate({ opacity: [0, 1] }, { duration: 700, delay, easing: calm, fill: "backwards" }),
        el.animate({ transform: ["translateY(1.5rem)", "none"] }, { duration: 900, delay, easing: calm, fill: "backwards" }),
      ];
      if (el.matches(".underlined, .underlined-center")) moves.push(el.animate({ transform: ["scaleX(0)", "scaleX(1)"] }, { duration: 900, delay: delay + 150, easing: calm, fill: "backwards", pseudoElement: "::after" }));
      moves.forEach((a) => a.pause());
      held.set(el, moves);
      seen.observe(el);
    };
    const watch = (within: ParentNode) => within.querySelectorAll<HTMLElement>("[data-reveal]").forEach(hold);

    document.querySelectorAll<HTMLElement>("[data-reveal]").forEach((el) => {
      const box = el.getBoundingClientRect();
      if (box.height && box.top < innerHeight) known.add(el);
    });
    watch(document);
    const added = new MutationObserver((changes) => {
      for (const c of changes)
        c.addedNodes.forEach((n) => {
          if (!(n instanceof HTMLElement)) return;
          if (n.matches("[data-reveal]")) hold(n);
          watch(n);
        });
    });
    added.observe(document.body, { childList: true, subtree: true });
    return () => {
      seen.disconnect();
      added.disconnect();
      held.forEach((moves) => moves.forEach((a) => a.cancel()));
    };
  }, []);
  return null;
}
