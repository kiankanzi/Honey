"use client";

import { useEffect } from "react";

/**
 * Brings [data-reveal] elements to rest as they're scrolled into view, once each. One observer for
 * the whole shop. Nothing is hidden until this runs, and whatever is on screen by then stays put.
 */
export function Reveals() {
  useEffect(() => {
    const root = document.documentElement;
    const seen = new IntersectionObserver(
      (entries) => {
        for (const e of entries)
          if (e.isIntersecting) {
            (e.target as HTMLElement).dataset.seen = "";
            seen.unobserve(e.target);
          }
      },
      { rootMargin: "0px 0px -9% 0px" },
    );
    const watch = (within: ParentNode) => within.querySelectorAll<HTMLElement>("[data-reveal]:not([data-seen])").forEach((el) => seen.observe(el));
    document.querySelectorAll<HTMLElement>("[data-reveal]").forEach((el) => {
      const box = el.getBoundingClientRect();
      if (box.height && box.top < innerHeight) el.dataset.seen = "";
    });
    root.dataset.live = "";
    watch(document);
    const added = new MutationObserver((changes) => {
      for (const c of changes)
        c.addedNodes.forEach((n) => {
          if (!(n instanceof HTMLElement)) return;
          if (n.matches("[data-reveal]:not([data-seen])")) seen.observe(n);
          watch(n);
        });
    });
    added.observe(document.body, { childList: true, subtree: true });
    return () => {
      seen.disconnect();
      added.disconnect();
      delete root.dataset.live;
    };
  }, []);
  return null;
}
