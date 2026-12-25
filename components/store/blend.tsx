"use client";

import { useState } from "react";
import { PFUND_MAX, scaleColour } from "@/lib/honey";
import { number } from "@/lib/i18n";
import { useLang, useTwo } from "./lang";

const channels = (rgb: string) => (rgb.startsWith("#") ? [1, 3, 5].map((i) => parseInt(rgb.slice(i, i + 2), 16)) : rgb.match(/\d+/g)!.map(Number));
const shapes = ["57% 43% 46% 54% / 48% 55% 45% 52%", "44% 56% 58% 42% / 55% 46% 54% 45%", "51% 49% 41% 59% / 58% 44% 56% 42%", "62% 38% 53% 47% / 47% 52% 48% 53%"];

/** Pull the thread and five pools of honey run together into one. Shows what blending takes away. */
export function Blend({ honeys }: { honeys: { slug: string; name: string; pfund: number; tasting: string }[] }) {
  const lang = useLang();
  const t = useTwo();
  const [mix, setMix] = useState(0);
  const m = mix / 100;
  const own = honeys.map((h) => scaleColour(h.pfund / PFUND_MAX));
  const mean = `rgb(${[0, 1, 2].map((i) => Math.round(own.reduce((sum, c) => sum + channels(c)[i], 0) / own.length)).join(" ")})`;
  const names = Math.max(0, 1 - m * 2.2);
  const top = Math.ceil(honeys.length / 2);
  // Side by side on a wide screen, in two rows on a phone.
  const wide = (i: number) => ({ x: ((i + 0.5) / honeys.length) * 100, y: i % 2 ? 57 : 41 });
  const small = (i: number) => (i < top ? { x: ((i + 0.5) / top) * 100, y: 25 } : { x: ((i - top + 1) / (honeys.length - top + 1)) * 100, y: 73 });
  return (
    <div>
      <ul className="relative aspect-[1.08] [--d:31%] md:aspect-[2.5] md:[--d:17.5%]" style={{ "--m": m } as React.CSSProperties}>
        {honeys.map((h, i) => (
          <li
            key={h.slug}
            className="absolute start-[calc(var(--x)+(50%-var(--x))*var(--m))] top-[calc(var(--y)+(50%-var(--y))*var(--m))] ms-[calc(var(--d)*-0.5)] mt-[calc(var(--d)*-0.5)] w-(--d) [--x:var(--sx)] [--y:var(--sy)] md:[--x:var(--wx)] md:[--y:var(--wy)]"
            style={{ "--wx": `${wide(i).x}%`, "--wy": `${wide(i).y}%`, "--sx": `${small(i).x}%`, "--sy": `${small(i).y}%` } as React.CSSProperties}
          >
            <span
              aria-hidden
              className="block aspect-square"
              style={{ borderRadius: shapes[i % shapes.length], background: `color-mix(in srgb, ${mean} ${mix}%, ${own[i]})`, transform: `scale(${1 + m * 0.95}) rotate(${(i - 2) * m * 40}deg)` }}
            />
            <span className="mt-3 block text-center" style={{ opacity: names }}>
              <span className="block heading text-lg leading-snug md:text-d3">{h.name}</span>
              <span className="mx-auto mt-1 block max-w-[20ch] text-[0.9375rem] leading-relaxed text-muted-foreground max-md:hidden">{h.tasting}</span>
            </span>
          </li>
        ))}
        <li aria-hidden className="pointer-events-none absolute inset-0 grid place-items-center heading text-d1 text-[#33200f]" style={{ opacity: Math.max(0, (m - 0.75) * 4) }}>
          {t("عسل", "Honey")}
        </li>
      </ul>
      <div className="mx-auto mt-6 max-w-2xl md:mt-2">
        <input
          type="range"
          min={0}
          max={100}
          value={mix}
          onChange={(e) => setMix(Number(e.target.value))}
          aria-label={t("چقدر قاطی شده", "How much the honeys are blended")}
          aria-valuetext={mix === 0 ? t("جدا از هم", "Kept separate") : t(`${number(lang, mix)} درصد قاطی`, `${mix}% blended`)}
          className="thread"
          style={{ "--track": `linear-gradient(to ${lang === "fa" ? "left" : "right"}, ${own.map((c, i) => `${c} ${(i / own.length) * 55}% ${((i + 1) / own.length) * 55}%`).join(", ")}, ${mean} 85%)`, "--thumb": mean } as React.CSSProperties}
        />
        <div aria-hidden className="flex justify-between text-[0.9375rem] text-muted-foreground">
          <span>{t("جدا از هم", "Kept separate")}</span>
          <span>{t("قاطی", "Blended")}</span>
        </div>
        <p aria-live="polite" className="mt-6 min-h-[3.6em] text-center text-lg text-balance md:text-xl md:leading-[1.8]">
          {mix < 20
            ? t("پنج عسل، پنج رنگ. هرکدام می‌گوید آن روزها چه گلی باز بوده.", "Five honeys, five colours. Each one tells you what was flowering.")
            : mix < 80
              ? t("هرکدام کمی از دیگری گرفته و اسم‌ها دیگر معنای چندانی ندارند.", "A little of each goes into the next, and the names stop meaning much.")
              : t("حالا همهٔ شیشه‌ها یک‌جورند و کسی نمی‌داند زنبورها روی چه گلی بوده‌اند.", "Every jar matches now, and nobody could tell you what the bees were working.")}
        </p>
      </div>
    </div>
  );
}
