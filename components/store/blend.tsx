"use client";

import { useState } from "react";
import { PFUND_MAX, scaleColour } from "@/lib/honey";
import { number } from "@/lib/i18n";
import { useLang, useTwo } from "./lang";

const channels = (rgb: string) => (rgb.startsWith("#") ? [1, 3, 5].map((i) => parseInt(rgb.slice(i, i + 2), 16)) : rgb.match(/\d+/g)!.map(Number));

/** Pull the slider and five colours of honey close up into one. Shows what blending takes away. */
export function Blend({ honeys }: { honeys: { slug: string; name: string; pfund: number; tasting: string }[] }) {
  const lang = useLang();
  const t = useTwo();
  const [mix, setMix] = useState(0);
  const m = mix / 100;
  const own = honeys.map((h) => scaleColour(h.pfund / PFUND_MAX));
  const mean = `rgb(${[0, 1, 2].map((i) => Math.round(own.reduce((sum, c) => sum + channels(c)[i], 0) / own.length)).join(" ")})`;
  const names = Math.max(0, 1 - m * 1.8);
  const inner = `${16 * (1 - m)}px`;
  return (
    <div className="panel p-4 shadow-floating! md:p-7">
      <ul className="flex" style={{ gap: `${10 * (1 - m)}px` }}>
        {honeys.map((h, i) => (
          <li key={h.slug} className="min-w-0 flex-1 text-center">
            <span
              aria-hidden
              className="block h-32 md:h-44"
              style={{
                background: `color-mix(in srgb, ${mean} ${mix}%, ${own[i]})`,
                borderStartStartRadius: i ? inner : 16,
                borderEndStartRadius: i ? inner : 16,
                borderStartEndRadius: i < honeys.length - 1 ? inner : 16,
                borderEndEndRadius: i < honeys.length - 1 ? inner : 16,
              }}
            />
            <span className="mt-3 block" style={{ opacity: names }}>
              <span className="block text-xs leading-snug font-bold sm:text-sm md:text-lg">{h.name}</span>
              <span className="mx-auto mt-0.5 block max-w-[22ch] text-[0.9375rem] leading-relaxed text-muted-foreground max-md:hidden">{h.tasting}</span>
            </span>
          </li>
        ))}
      </ul>
      <div className="mx-auto mt-5 max-w-2xl">
        <input
          type="range"
          min={0}
          max={100}
          value={mix}
          onChange={(e) => setMix(Number(e.target.value))}
          aria-label={t("چقدر قاطی شده", "How much the honeys are blended")}
          aria-valuetext={mix === 0 ? t("جدا از هم", "Kept separate") : t(`${number(lang, mix)} درصد قاطی`, `${mix}% blended`)}
          className="rail"
          style={{ "--track": `linear-gradient(to ${lang === "fa" ? "left" : "right"}, ${own.map((c, i) => `${c} ${(i / own.length) * 55}% ${((i + 1) / own.length) * 55}%`).join(", ")}, ${mean} 85%)`, "--thumb": mean } as React.CSSProperties}
        />
        <div aria-hidden className="flex justify-between text-sm font-semibold text-muted-foreground">
          <span>{t("جدا از هم", "Kept separate")}</span>
          <span>{t("قاطی", "Blended")}</span>
        </div>
        <p aria-live="polite" className="mt-4 min-h-[3.6em] text-center text-[1.0625rem] text-balance md:min-h-[2em]">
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
