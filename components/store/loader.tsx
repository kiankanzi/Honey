"use client";

import { useEffect, useRef } from "react";
import { digits } from "@/lib/i18n";
import { useLang, useTwo } from "./lang";
import { LogoTile } from "./logo";
import { moves } from "./motion";

/** Never keep anyone waiting longer than this from the moment they opened the page, however slow the connection is. */
const LONGEST = 9000;
/** Long enough to see the tile fill, even when everything was already in the browser's cache. */
const SHORTEST = 500;

/** Asks for a picture without touching the page's own element, which React may not have taken over yet. */
const ready = (img: HTMLImageElement) => {
  if (img.loading !== "lazy") return img.decode();
  const copy = new Image();
  copy.sizes = img.sizes;
  copy.srcset = img.srcset;
  copy.src = img.src;
  return copy.decode();
};

/**
 * Lets the page take its shape a section at a time, so it can answer in between, and gathers the
 * pictures this screen shows. The rest of a section's life is up to the "later" rule in globals.css.
 */
async function unfold() {
  const pictures = new Set<HTMLImageElement>();
  const parts = [...document.querySelectorAll<HTMLElement>("[data-site-header], :is(#main, [data-page]) > :not(.later, [data-page]), .held, .later")];
  for (const part of parts) {
    if (part.matches(".held")) part.style.contentVisibility = "visible";
    if (part.matches(".later")) part.style.contentVisibility = "auto";
    await wait(0);
    for (const img of part.querySelectorAll("img")) if (img.checkVisibility()) pictures.add(img);
  }
  return { parts, pictures: [...pictures] };
}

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
    // Changing the language puts another loading screen in this one's place.
    let gone = false;
    let undo = () => {};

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
      if (!still) await wait(120);
      const veil = el.querySelector("[data-veil]");
      if (gone || !veil || !count.current) return;
      el.dataset.leaving = "";
      delete root.dataset.loading;
      undo();
      const options = { duration: still ? 150 : 540, easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "forwards" } as const;
      const moves = [veil.animate({ opacity: [1, 0] }, { ...options, easing: "ease-out" }), count.current.animate({ opacity: [1, 0] }, { ...options, duration: 160 })];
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

    const start = async () => {
      const code = moves();
      // Pictures wait to be scrolled to by themselves. Here they're all asked for, except the ones this screen never shows.
      const { parts, pictures } = await unfold();
      undo = () => parts.forEach((part) => part.style.removeProperty("content-visibility"));
      if (gone) return undo();
      const jobs = [
        code,
        document.fonts.ready,
        document.readyState === "complete" ? null : new Promise((done) => addEventListener("load", done, { once: true })),
        wait(Math.max(0, SHORTEST - performance.now())),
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
    return () => {
      over = gone = true;
      clearTimeout(late);
      undo();
      delete el.dataset.leaving;
    };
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
