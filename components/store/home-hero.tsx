"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import WakeSlider from "@/components/reactbits/WakeSlider";
import { Button } from "@/components/ui/button";
import type { CardProduct } from "@/lib/card";
import { cutoutFor, gradeFor, PFUND_MAX, roomFor, scaleColour, shortName } from "@/lib/honey";
import { cn } from "@/lib/utils";
import { AddButton } from "./add-button";
import { Carried, Jar, ProductLink, useCarried } from "./jar";
import { settle } from "./motion";
import { firstSize, Sizes } from "./purchase";

const BARS = 44;
const barColor = (i: number) => scaleColour((i + 0.5) / BARS);

/** Where each jar stands, as a share of the shelf. The chosen one takes the room it needs and the rest move up. */
function place(i: number, active: number, count: number) {
  const centre = (n: number) => 21 + (count > 1 ? (n * 58) / (count - 1) : 29);
  if (i === active) return centre(i);
  const [edge, others, k] = i < active ? [centre(active) - 27, active, i] : [100 - (centre(active) + 27), count - 1 - active, count - 1 - i];
  const at = others > 1 ? 9 + (k * Math.max(edge - 9, 9)) / (others - 1) : 9;
  return i < active ? at : 100 - at;
}

/**
 * The question people really have in front of a shelf of honey, and a control that answers it.
 * Everything on the first screen follows the slider: the jar, the light, the price and the button.
 */
export function HomeHero({ honeys, start }: { honeys: CardProduct[]; start: number }) {
  const stops = honeys.map((h) => h.pfund!);
  const [mm, setMm] = useState(stops[start]);
  const [chosen, setChosen] = useState<Record<string, string>>({});
  const [carried, carry] = useCarried();
  const active = stops.reduce((best, s, i) => (Math.abs(s - mm) < Math.abs(stops[best] - mm) ? i : best), 0);
  const honey = honeys[active];
  const room = roomFor(honey);
  const variantId = chosen[honey.id] ?? firstSize(honey);

  return (
    <section
      data-product
      data-opens={room.tone}
      data-tone={room.tone}
      aria-labelledby="hero-title"
      style={{ "--wall": room.wall, "--glow": room.glow, "--light-x": "68%", "--light-y": "46%" } as React.CSSProperties}
      className="room room-shift room-light -mt-(--header-h) overflow-hidden pt-(--header-h)"
    >
      <div className="shell grid gap-x-12 pt-4 pb-10 max-lg:pb-9 lg:min-h-[calc(min(100svh,58rem)-var(--header-h))] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center lg:py-8 xl:gap-x-20">
        <div className="contents lg:block">
          <h1 id="hero-title" className="text-d1 max-lg:mx-auto max-lg:max-w-[11ch] max-lg:text-center lg:max-w-[9ch] lg:text-[clamp(3.75rem,6.1vw,6.25rem)]">
            How dark do you like your honey?
          </h1>
          <div className="max-lg:order-last max-lg:mt-7">
            <p className="max-w-[40ch] text-lg leading-relaxed text-pretty text-muted-foreground max-lg:mx-auto max-lg:text-center lg:mt-7">
              Pale honey is mild. Dark honey is strong. Slide along the scale and stop where it sounds good to you.
            </p>
            <div className="mt-6 flex flex-wrap gap-3 max-lg:justify-center lg:mt-8">
              <Button asChild size="lg">
                <Link href="/shop">Shop the collection</Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/our-story">Our story</Link>
              </Button>
            </div>
          </div>
        </div>

        <div className="@container min-w-0 max-lg:mx-auto max-lg:mt-4 max-lg:w-full max-lg:max-w-xl">
          <div className="relative [--jar:min(50cqw,calc((100svh-29rem)/1.15),21rem)] max-lg:[--jar:clamp(9.5rem,46cqw,15rem)]">
            <div aria-hidden className="h-[calc(var(--jar)*1.149)]" />
            {honeys.map((h, i) => {
              const on = i === active;
              return (
                <motion.div
                  key={h.id}
                  className="absolute bottom-0 left-0 w-(--jar) origin-bottom"
                  initial={false}
                  animate={{ x: `calc(${place(i, active, honeys.length)}cqw - 50%)`, scale: on ? 1 : 0.42 }}
                  transition={{ type: "spring", duration: 0.6, bounce: 0.14 }}
                  style={{ zIndex: 20 - Math.abs(i - active) }}
                >
                  <Link
                    href={`/shop/${h.slug}`}
                    // The slider does this job for the keyboard and for screen readers.
                    tabIndex={-1}
                    aria-hidden
                    onClick={(e) => {
                      if (on) return carry();
                      e.preventDefault();
                      setMm(stops[i]);
                    }}
                    className="block"
                  >
                    <Carried slug={h.slug} active={on && carried}>
                      <Jar src={cutoutFor(h.slug)!} sizes="(min-width: 1024px) 21rem, 46vw" eager flies={on} />
                    </Carried>
                  </Link>
                </motion.div>
              );
            })}
          </div>

          <div className="relative z-30 rounded-2xl bg-card p-4 text-charcoal shadow-[0_24px_40px_-28px_rgb(37_20_8/0.65)] sm:p-6 lg:pt-5" style={ink}>
            <WakeSlider
              ariaLabel="Honey colour, from pale to dark"
              value={mm}
              onChange={setMm}
              onSettle={() => setMm(honey.pfund!)}
              min={0}
              max={PFUND_MAX}
              stops={stops}
              bars={BARS}
              barColor={barColor}
              handleColor="#252820"
              height={60}
              restHeight={22}
              reach={5}
              gap={3}
              formatValue={() => `${honey.name}, ${gradeFor(honey.pfund!).name.toLowerCase()}`}
            />
            <div aria-hidden className="flex justify-between text-sm text-muted-foreground">
              <span>Pale and mild</span>
              <span>Dark and strong</span>
            </div>

            <div className="mt-4 grid items-end gap-x-6 gap-y-4 border-t pt-4 @xl:grid-cols-[minmax(0,1fr)_auto]">
              <div className="relative min-h-16 @xl:min-h-19">
                <AnimatePresence initial={false} mode="popLayout">
                  <motion.div
                    key={honey.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.26, ease: settle }}
                  >
                    <h2 className="text-d3 leading-none">
                      <ProductLink slug={honey.slug} onCarry={carry} className="decoration-1 underline-offset-4 hover:underline">
                        {shortName(honey.name)}
                      </ProductLink>
                    </h2>
                    <p className="mt-2 text-base leading-snug text-pretty text-muted-foreground">{honey.tasting ?? honey.summary}</p>
                  </motion.div>
                </AnimatePresence>
              </div>
              <div className={cn("flex flex-wrap items-center gap-2.5", honey.variants.length > 1 ? "justify-between" : "justify-end")}>
                {honey.variants.length > 1 && (
                  <Sizes product={honey} value={variantId} size="md" onChange={(v) => setChosen({ ...chosen, [honey.id]: v })} />
                )}
                <AddButton product={honey} variantId={variantId} price size="lg" className="h-12 min-w-46 px-5 max-sm:grow" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** The tray under the jars stays cream whatever the room does, so it needs its own ink. */
const ink = {
  "--foreground": "#252820",
  "--muted-foreground": "#5b624c",
  "--primary": "#263d30",
  "--primary-foreground": "#f7f4ec",
  "--border": "rgb(37 40 32 / 0.14)",
  "--ring": "#263d30",
} as React.CSSProperties;
