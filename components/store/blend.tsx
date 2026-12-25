"use client";

import { useState } from "react";
import WakeSlider from "@/components/reactbits/WakeSlider";
import { PFUND_MAX, scaleColour } from "@/lib/honey";

const channels = (rgb: string) => (rgb.startsWith("#") ? [1, 3, 5].map((i) => parseInt(rgb.slice(i, i + 2), 16)) : rgb.match(/\d+/g)!.map(Number));

/** Pull the slider and five honeys turn into one. Shows what blending takes away. */
export function Blend({ honeys }: { honeys: { slug: string; name: string; pfund: number; tasting: string }[] }) {
  const [mix, setMix] = useState(0);
  const own = honeys.map((h) => scaleColour(h.pfund / PFUND_MAX));
  const mean = [0, 1, 2].map((i) => Math.round(own.reduce((sum, c) => sum + channels(c)[i], 0) / own.length));
  const fade = (from: number, to: number) => Math.min(1, Math.max(0, (mix - from) / (to - from)));
  return (
    <div>
      <ul className="grid gap-2 sm:gap-5 lg:gap-8" style={{ gridTemplateColumns: `repeat(${honeys.length}, minmax(0, 1fr))` }}>
        {honeys.map((h, i) => (
          <li key={h.slug} className="text-center">
            <span aria-hidden className="mx-auto block h-[clamp(0.75rem,1.8vw,1.75rem)] w-[88%] rounded-md bg-[linear-gradient(#d8b083,#b98a58)]" />
            <span
              aria-hidden
              className="mt-[3%] block aspect-[0.92] rounded-[10px_10px_18px_18px] shadow-[inset_0_0_0_2px_rgb(37_40_32/0.12),inset_10px_0_12px_-10px_rgb(255_255_255/0.8)] lg:rounded-[18px_18px_36px_36px]"
              style={{ background: `color-mix(in srgb, rgb(${mean.join(" ")}) ${mix}%, ${own[i]})` }}
            />
            <span className="relative mt-3 block font-heading text-[0.8125rem] leading-tight min-[400px]:text-[0.9375rem] sm:text-xl lg:text-d4">
              <span style={{ opacity: 1 - fade(35, 70) }}>{h.name}</span>
              <span aria-hidden className="absolute inset-0" style={{ opacity: fade(60, 95) }}>
                Honey
              </span>
            </span>
            <span className="mt-1 block text-[0.9375rem] leading-snug text-muted-foreground max-md:hidden" style={{ opacity: 1 - fade(10, 60) }}>
              {h.tasting}
            </span>
          </li>
        ))}
      </ul>
      <div className="mx-auto mt-7 max-w-2xl">
        <WakeSlider
          ariaLabel="How much the honeys are blended"
          value={mix}
          onChange={setMix}
          min={0}
          max={100}
          step={5}
          bars={40}
          fillColor="var(--foreground)"
          trackColor="color-mix(in srgb, var(--foreground) 18%, transparent)"
          handleColor="var(--foreground)"
          height={52}
          restHeight={16}
          reach={5}
          gap={4}
          formatValue={(v) => (v === 0 ? "Kept separate" : `${v}% blended`)}
        />
        <div aria-hidden className="mt-2.5 flex justify-between text-sm text-muted-foreground">
          <span>Kept separate</span>
          <span>Blended</span>
        </div>
        <p aria-live="polite" className="mt-5 min-h-[3.4em] text-center text-lg leading-relaxed text-balance">
          {mix < 20
            ? "Five honeys, five colours. Each one tells you what was flowering."
            : mix < 80
              ? "A little of each goes into the next, and the names stop meaning much."
              : "Every jar matches now, and nobody could tell you what the bees were working."}
        </p>
      </div>
    </div>
  );
}
