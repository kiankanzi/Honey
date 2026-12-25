"use client";

import { useEffect, useRef } from "react";
import { digits } from "@/lib/i18n";
import { useLang, useTwo } from "./lang";
import { LogoTile } from "./logo";

/** Never keep anyone waiting longer than this from the moment they opened the page, however slow the connection is. */
const LONGEST = 9000;
/** Long enough to see the tile fill, even when everything was already in the browser's cache. */
const SHORTEST = 650;

/** Asks for a picture without touching the page's own element, which React may not have taken over yet. */
const ready = (img: HTMLImageElement) => {
  if (img.loading !== "lazy") return img.decode();
  const copy = new Image();
  copy.sizes = img.sizes;
  copy.srcset = img.srcset;
  copy.src = img.src;
  return copy.decode();
};

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

/**
 * Stands in front of the site until the page can appear complete: its typeface, every picture it
 * shows, decoded, and the code that moves things. The level in the tile is the real share that has
 * arrived. The tile then goes to its place in the header, which is the same tile.
 *
 * Whether it shows at all is decided by lib/loading.ts, before the first paint.
 */
export function Loader() {
  const lang = useLang();
  const t = useTwo();
  const box = useRef<HTMLDivElement>(null);
  const tile = useRef<HTMLSpanElement>(null);
  const count = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const el = box.current;
    if (!el || !("loading" in root.dataset)) return;
    let over = false;

    const show = (part: number) => {
      el.style.setProperty("--level", String(part));
      el.setAttribute("aria-valuenow", String(Math.round(part * 100)));
      if (count.current) count.current.textContent = digits(lang, `${Math.round(part * 100)}${lang === "fa" ? "٪" : "%"}`);
    };

    const leave = async () => {
      if (over) return;
      over = true;
      show(1);
      const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!still) await wait(320);
      el.dataset.leaving = "";
      delete root.dataset.loading;
      const options = { duration: still ? 150 : 620, easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "forwards" } as const;
      const moves = [el.querySelector("[data-veil]")!.animate({ opacity: [1, 0] }, { ...options, easing: "ease-out" }), count.current!.animate({ opacity: [1, 0] }, { ...options, duration: 160 })];
      const home = [...document.querySelectorAll("[data-site-header] [data-logo-tile]")].find((x) => x.getClientRects().length);
      if (tile.current && home && !still && scrollY < 200) {
        const a = tile.current.getBoundingClientRect();
        const b = home.getBoundingClientRect();
        moves.push(
          tile.current.animate(
            { transform: ["none", `translate(${b.left + b.width / 2 - a.left - a.width / 2}px, ${b.top + b.height / 2 - a.top - a.height / 2}px) scale(${b.width / a.width})`] },
            options,
          ),
        );
      } else if (tile.current) moves.push(tile.current.animate({ opacity: [1, 0] }, { ...options, duration: 200 }));
      await Promise.allSettled(moves.map((m) => m.finished));
      delete el.dataset.leaving;
    };

    const start = () => {
      // Pictures wait to be scrolled to by themselves. Here they're all asked for, except the ones this screen never shows.
      const pictures = [...document.querySelectorAll<HTMLImageElement>("[data-site-header] img, #main img")].filter((img) => img.getClientRects().length);
      const jobs = [
        document.fonts.ready,
        document.readyState === "complete" ? null : new Promise((done) => addEventListener("load", done, { once: true })),
        wait(SHORTEST),
        ...pictures.map(ready),
      ];
      let here = 0;
      // A picture that fails counts as arrived: the page has its own way of showing that.
      const all = jobs.map((job) => Promise.resolve(job).then(() => {}, () => {}).then(() => !over && show(0.08 + (0.92 * ++here) / jobs.length)));
      Promise.all(all).then(leave);
    };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
    else start();
    const late = setTimeout(leave, Math.max(0, LONGEST - performance.now()));
    return () => clearTimeout(late);
  }, [lang]);

  return (
    <div
      ref={box}
      id="loader"
      role="progressbar"
      aria-label={t("در حال آماده شدن", "Getting ready")}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={0}
      style={{ "--level": 0.08 } as React.CSSProperties}
      className="fixed inset-0 z-[80] place-items-center data-leaving:pointer-events-none"
    >
      <span data-veil className="comb absolute inset-0 isolate bg-background" />
      <span className="relative grid justify-items-center gap-4">
        <LogoTile ref={tile} level className="size-24 shadow-lying" />
        <span ref={count} className="text-lg font-bold text-muted-foreground tabular-nums">
          {lang === "fa" ? "۰٪" : "0%"}
        </span>
      </span>
    </div>
  );
}
