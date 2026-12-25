"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { animate, AnimatePresence, motion, useMotionValue, useMotionValueEvent, useTransform, type MotionValue } from "motion/react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import type { FinderHoney } from "@/lib/finder";
import { cutoutFor, gradeFor, roomFor, roomProps, scaleColour } from "@/lib/honey";
import { cn } from "@/lib/utils";
import { AddButton } from "./add-button";
import { Edge } from "./edge";
import { Carried, Jar, ProductLink, useCarried } from "./jar";
import { useLang, useTwo } from "./lang";
import { settle, useStill } from "./motion";
import { LivePrice } from "./price";
import { firstSize, SizeWords } from "./purchase";

/**
 * Every honey on one shelf, from the palest to the darkest. Drag it, slide the thread underneath or
 * press a jar, and the whole room takes the colour of the honey in front.
 */
export function HomeShades({ honeys, start }: { honeys: FinderHoney[]; start: number }) {
  const lang = useLang();
  const t = useTwo();
  const still = useStill();
  const pos = useMotionValue(start);
  const [at, setAt] = useState(start);
  const [sizes, setSizes] = useState<Record<string, string>>({});
  const [carried, carry] = useCarried();
  const range = useRef<HTMLInputElement>(null);
  const drag = useRef<{ x: number; from: number; moved: boolean; gap: number } | null>(null);
  const last = honeys.length - 1;
  const dir = lang === "fa" ? -1 : 1;
  const within = (v: number) => Math.min(last, Math.max(0, v));

  useMotionValueEvent(pos, "change", (v) => {
    const near = within(Math.round(v));
    if (near !== at) setAt(near);
    if (range.current && document.activeElement !== range.current) range.current.value = String(v);
  });
  const go = (to: number) => {
    animate(pos, within(to), { duration: still ? 0 : 0.75, ease: settle });
    if (range.current) range.current.value = String(within(to));
  };

  const { card, goodWith } = honeys[at];
  const variantId = sizes[card.id] ?? firstSize(card);
  const variant = card.variants.find((v) => v.id === variantId) ?? card.variants[0];
  // Long names are set smaller, so each one fills about the same width.
  const letters = Math.max(5, card.short.length);

  return (
    <section data-product {...roomProps(roomFor(card))} className="room room-shift relative z-2 overflow-x-clip bg-[radial-gradient(ellipse_48%_34%_at_50%_42%,var(--glow),transparent)]" aria-labelledby="shades">
      <Edge shape="dome" at="top" className="text-(--wall)" />
      <div className="shell relative z-3 pt-6 text-center md:pt-10">
        <h2 id="shades" className="text-d3">
          {t("از روشن‌ترین تا تیره‌ترین", "From the palest to the darkest")}
        </h2>
        <p className="mx-auto mt-1.5 max-w-[46ch] text-pretty text-muted-foreground">
          {t("هرچه عسل تیره‌تر باشد، طعمش سنگین‌تر است. از روشن شروع کنید و جلو بروید.", "The darker the honey, the heavier it tastes. Start pale and work your way along.")}
        </p>
      </div>

      <div
        className="relative mt-6 h-[clamp(20rem,46vw,40rem)] cursor-grab touch-pan-y overflow-x-clip select-none active:cursor-grabbing md:mt-2"
        onPointerDown={(e) => {
          if (e.button) return;
          pos.stop();
          drag.current = { x: e.clientX, from: pos.get(), moved: false, gap: e.currentTarget.clientWidth * (e.currentTarget.clientWidth < 768 ? 0.44 : 0.25) };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d) return;
          const dx = e.clientX - d.x;
          if (!d.moved && Math.abs(dx) < 6) return;
          if (!d.moved) e.currentTarget.setPointerCapture(e.pointerId);
          d.moved = true;
          pos.set(Math.min(last + 0.25, Math.max(-0.25, d.from - (dx / d.gap) * dir)));
        }}
        onPointerUp={() => {
          const d = drag.current;
          drag.current = null;
          if (d) go(Math.round(pos.get()));
        }}
        onPointerCancel={() => {
          drag.current = null;
          go(Math.round(pos.get()));
        }}
      >
        <AnimatePresence initial={false}>
          <motion.span
            key={card.id}
            aria-hidden
            initial={{ opacity: 0, y: 36 }}
            animate={{ opacity: 0.14, y: 0 }}
            exit={{ opacity: 0, y: -24 }}
            transition={{ duration: 0.6, ease: settle }}
            className="heading absolute inset-x-0 top-[2%] text-center leading-none whitespace-nowrap"
            style={{ fontSize: `min(${lang === "fa" ? 128 / letters : 134 / letters}vw, 24rem)` }}
          >
            {card.short}
          </motion.span>
        </AnimatePresence>
        {honeys.map((h, i) => (
          <OnShelf key={h.card.id} pos={pos} at={i} dir={dir}>
            <Carried slug={h.card.slug} active={carried && i === at}>
              <button
                type="button"
                tabIndex={-1}
                aria-hidden
                className={cn("block w-full", i === at ? "pointer-events-none" : "cursor-pointer")}
                onClick={() => {
                  if (!drag.current?.moved) go(i);
                }}
              >
                <Jar src={cutoutFor(h.card.slug)!} sizes="(min-width: 1024px) 27rem, 60vw" flies={i === at} />
              </button>
            </Carried>
          </OnShelf>
        ))}
      </div>

      <div className="shell relative z-3 pb-[clamp(4.5rem,11vw,10rem)]">
        <div className="mx-auto flex max-w-3xl items-center gap-3 md:gap-5">
          <Button type="button" variant="ghost" size="icon" aria-label={t("روشن‌تر", "Paler")} disabled={at === 0} onClick={() => go(at - 1)}>
            <ChevronLeft className="flip" strokeWidth={1.5} />
          </Button>
          <input
            ref={range}
            type="range"
            min={0}
            max={last}
            step="any"
            defaultValue={start}
            aria-label={t("رنگ عسل، از روشن تا تیره", "Honey colour, from pale to dark")}
            aria-valuetext={`${card.name}${t("، ", ", ")}${gradeFor(card.pfund!).name[lang]}`}
            className="thread"
            style={
              {
                "--track": `linear-gradient(to ${lang === "fa" ? "left" : "right"}, ${honeys.map((h, i) => `${scaleColour(h.card.pfund! / 130)} ${(i / last) * 100}%`).join(", ")})`,
                "--thumb": gradeFor(card.pfund!).swatch,
              } as React.CSSProperties
            }
            onChange={(e) => {
              pos.stop();
              pos.set(Number(e.target.value));
            }}
            onPointerUp={() => go(Math.round(pos.get()))}
            onKeyDown={(e) => {
              const back = lang === "fa" ? "ArrowRight" : "ArrowLeft";
              const on = lang === "fa" ? "ArrowLeft" : "ArrowRight";
              const to = e.key === back || e.key === "ArrowDown" ? at - 1 : e.key === on || e.key === "ArrowUp" ? at + 1 : e.key === "Home" ? 0 : e.key === "End" ? last : null;
              if (to === null) return;
              e.preventDefault();
              go(to);
            }}
          />
          <Button type="button" variant="ghost" size="icon" aria-label={t("تیره‌تر", "Darker")} disabled={at === last} onClick={() => go(at + 1)}>
            <ChevronRight className="flip" strokeWidth={1.5} />
          </Button>
        </div>

        <div className="relative mt-8 min-h-56 md:mt-10 md:min-h-32">
          <AnimatePresence initial={false} mode="popLayout">
            <motion.div
              key={card.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0, transition: { duration: 0.45, ease: settle, delay: 0.08 } }}
              exit={{ opacity: 0, transition: { duration: 0.14 } }}
              className="mx-auto grid max-w-6xl items-center gap-x-12 gap-y-5 max-md:text-center md:grid-cols-[minmax(0,1fr)_auto]"
            >
              <div>
                <h3 className="text-d2">
                  <ProductLink slug={card.slug} onCarry={carry} className="decoration-1 underline-offset-[0.2em] hover:underline">
                    {card.name}
                  </ProductLink>
                </h3>
                <p className="mt-1 text-lg text-pretty text-muted-foreground">
                  {card.tasting}
                  {goodWith && <span className="max-md:hidden">{t(`. همراه خوبِ ${goodWith}.`, `. Good with ${goodWith.charAt(0).toLowerCase()}${goodWith.slice(1)}.`)}</span>}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-3 max-md:justify-center">
                <SizeWords product={card} value={variant.id} onChange={(v) => setSizes({ ...sizes, [card.id]: v })} />
                <LivePrice toman={variant.price} className="text-d4 font-medium" />
                <AddButton product={card} variantId={variant.id} compact />
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
      <Edge shape="swell" className="text-cream" />
    </section>
  );
}

/** One jar's place. The shelf is curved like the inside of a bowl, so the jars further out sit higher. */
function OnShelf({ pos, at, dir, children }: { pos: MotionValue<number>; at: number; dir: number; children: React.ReactNode }) {
  const off = (v: number) => at - v;
  const x = useTransform(pos, (v) => `${Math.sign(off(v)) * dir * (Math.min(1, Math.abs(off(v))) * 92 + Math.max(0, Math.abs(off(v)) - 1) * 62)}%`);
  const y = useTransform(pos, (v) => `${-Math.min(9, off(v) ** 2) * 6}%`);
  const scale = useTransform(pos, (v) => 1 / (1 + Math.min(3, Math.abs(off(v))) * 0.42));
  const opacity = useTransform(pos, (v) => 1 - Math.max(0, Math.abs(off(v)) - 2) * 0.8);
  const zIndex = useTransform(pos, (v) => 20 - Math.round(Math.abs(off(v)) * 4));
  return (
    <motion.div className="absolute bottom-[4%] left-1/2 -ml-[clamp(6.75rem,14vw,12.25rem)] w-[clamp(13.5rem,28vw,24.5rem)] origin-bottom" style={{ x, y, scale, opacity, zIndex }}>
      {children}
    </motion.div>
  );
}
