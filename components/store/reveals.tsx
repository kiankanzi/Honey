"use client";

import { useEffect } from "react";

const calm = "cubic-bezier(0.16, 1, 0.3, 1)";

/**
 * Brings [data-reveal] elements to rest as they're scrolled into view, once each. One pair of
 * observers for the whole shop. An element that comes near the screen is held at the first frame of an
 * animation and let go when it arrives, so nothing is written to the page itself, and nothing far
 * below is touched. Whatever is already on screen stays put, and without scripts, or with less motion
 * asked for, everything is simply there.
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
    const near = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          near.unobserve(e.target);
          // On screen already, or passed by a jump down the page: leave it as it is.
          if (e.boundingClientRect.top >= innerHeight) hold(e.target as HTMLElement);
        }
      },
      { rootMargin: "0px 0px 70% 0px" },
    );
    const watch = (el: Element) => {
      if (known.has(el)) return;
      known.add(el);
      near.observe(el);
    };

    document.querySelectorAll("[data-reveal]").forEach(watch);
    const added = new MutationObserver((changes) => {
      for (const c of changes)
        c.addedNodes.forEach((n) => {
          if (!(n instanceof HTMLElement)) return;
          if (n.matches("[data-reveal]")) watch(n);
          n.querySelectorAll("[data-reveal]").forEach(watch);
        });
    });
    added.observe(document.body, { childList: true, subtree: true });
    return () => {
      near.disconnect();
      seen.disconnect();
      added.disconnect();
      held.forEach((moves) => moves.forEach((a) => a.cancel()));
    };
  }, []);
  return null;
}
