"use client";

import { CalendarDays, Plus, Utensils } from "lucide-react";
import { useScroll, useTransform } from "motion/react";
import * as m from "motion/react-m";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { FinderHoney } from "@/lib/finder";
import { cutoutFor, gradeFor, months, roomFor, roomProps, scaleGradient, scalePosition, tasteOf } from "@/lib/honey";
import { cn } from "@/lib/utils";
import { AddButton } from "./add-button";
import { Jar } from "./jar";
import { Link, useLang, useTwo } from "./lang";
import { useStill } from "./motion";
import { Photo } from "./photo";
import { LivePrice } from "./price";
import { firstSize } from "./purchase";
import { Segment } from "./segment";

const shades = [
  { value: "mild", label: { fa: "روشن", en: "Pale" } },
  { value: "round", label: { fa: "کهربایی", en: "Amber" } },
  { value: "bold", label: { fa: "تیره", en: "Dark" } },
] as const;

/** What the shop is about, in one move: pick a shade, and the jar, its month, its table and its price follow. */
export function HomeHero({ honeys }: { honeys: FinderHoney[] }) {
  const lang = useLang();
  const t = useTwo();
  const picks = shades.flatMap((s) => {
    const all = honeys.filter((h) => tasteOf(h.card.pfund!) === s.value);
    const honey = all.find((h) => h.card.inStock && h.harvest) ?? all.find((h) => h.card.inStock) ?? all[0];
    return honey ? [{ ...s, honey }] : [];
  });
  const [shade, setShade] = useState<string>(picks.some((p) => p.value === "round") ? "round" : (picks[0]?.value ?? ""));
  const now = picks.find((p) => p.value === shade);

  return (
    <section aria-labelledby="hero-title" className="shell grid items-center gap-x-10 gap-y-8 pt-8 pb-10 md:pt-14 lg:min-h-[calc(100svh-var(--header-h)-2rem)] lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:pt-6 lg:pb-14">
      <div className="held lg:max-w-[36rem]">
        <Link href="/our-story" className="rise inline-flex items-center gap-2 rounded-full border border-edge bg-card px-3.5 py-1 text-sm font-semibold text-brand transition-colors duration-300 hover:border-input hover:bg-secondary">
          <span aria-hidden className="grid size-3.5 place-items-center rounded-full bg-accent">
            <span className="size-2 rounded-full bg-primary" />
          </span>
          {t("داستان ما، از کندو تا شیشه", "Our story, from hive to jar")}
        </Link>
        <h1 id="hero-title" className="mt-4 text-d0 lg:text-[clamp(3.25rem,0.5rem+4.3vw,4.5rem)]">
          <span className="rise block" style={{ "--i": 1 } as React.CSSProperties}>
            {t("عسل دست‌نخورده،", "Honey left alone,")}{" "}
          </span>
          <span className="rise block" style={{ "--i": 2 } as React.CSSProperties}>
            {t("از روشن تا تیره", "from pale to dark")}
          </span>
        </h1>
        <p className="rise mt-3 text-lg text-pretty text-muted-foreground" style={{ "--i": 3 } as React.CSSProperties}>
          {t("شش عسل خام که هیچ‌کدام با دیگری قاطی نشده.", "Six raw honeys, and we never blend one into another.")}
        </p>

        {now && (
          <div data-product className="panel rise mt-6 p-4 shadow-floating md:p-5 lg:mt-7" style={{ "--i": 4 } as React.CSSProperties}>
            <p className="font-bold">{t("عسل امروزتان چه رنگی باشد؟", "Which shade would you like today?")}</p>
            <Segment aria-label={t("رنگ عسل", "Shade of honey")} value={shade} onChange={setShade} items={picks.map((p) => ({ value: p.value, label: p.label[lang] }))} className="mt-3 w-full" />
            <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <Offer honey={now.honey} />
            </div>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              <AddButton product={now.honey.card} variantId={firstSize(now.honey.card)} label={t("افزودن به سبد", "Add to cart")} icon={<Plus strokeWidth={2.25} />} className="px-4" />
              <Button asChild size="lg" variant="outline" className="px-4">
                <Link href="/shop">{t("دیدن فروشگاه", "Shop collection")}</Link>
              </Button>
            </div>
          </div>
        )}
      </div>
      {now && <Fan honeys={picks.map((p) => p.honey)} now={now.honey} />}
    </section>
  );
}

function Offer({ honey: { card } }: { honey: FinderHoney }) {
  const size = card.variants.find((v) => v.id === firstSize(card))!;
  const t = useTwo();
  return (
    <>
      <LivePrice toman={size.price} className="heading text-[1.75rem] leading-tight" />
      <p className="text-[0.9375rem] text-muted-foreground" aria-live="polite">
        <Link href={`/shop/${card.slug}`} className="font-semibold text-foreground underline-offset-4 hover:underline">
          {card.name}
        </Link>
        {t("، ", ", ")}
        {size.label}
      </p>
    </>
  );
}

/** Three cards about the chosen honey. They lie on one another, and scrolling lays them out. */
function Fan({ honeys, now }: { honeys: FinderHoney[]; now: FinderHoney }) {
  const lang = useLang();
  const t = useTwo();
  const still = useStill();
  const dir = lang === "fa" ? -1 : 1;
  const { scrollY } = useScroll();
  const at = (from: number, to: number) => (y: number) => (still ? to : from + (to - from) * Math.min(1, Math.max(0, y / 420)));
  const month = { x: useTransform(scrollY, (y) => at(-14, 10)(y) * dir), y: useTransform(scrollY, at(26, -18)), rotate: useTransform(scrollY, (y) => at(5, 1)(y) * dir) };
  const jar = { rotate: useTransform(scrollY, (y) => at(-2, 0)(y) * dir) };
  const table = { x: useTransform(scrollY, (y) => at(34, -8)(y) * dir), y: useTransform(scrollY, at(-30, 14)), rotate: useTransform(scrollY, (y) => at(4, 0)(y) * dir) };
  const { card, harvest, goodWith } = now;
  const grade = gradeFor(card.pfund!);
  const here = harvest ? Math.floor(harvest.at) : -1;

  return (
    <div aria-hidden className="held relative mx-auto h-[23.5rem] w-full max-w-[23rem] sm:h-[29rem] sm:max-w-[30rem] lg:h-[37rem] lg:max-w-[36rem]">
      <m.div style={month} className="absolute end-0 top-0 w-[62%] max-w-[18rem]">
        <div className="panel rise p-4 shadow-floating" style={{ "--i": 5 } as React.CSSProperties}>
          <p className="flex items-center gap-3 font-bold max-sm:text-sm">
            <span className="tile size-9 rounded-[10px]">
              <CalendarDays className="size-4.5!" />
            </span>
            {harvest ? t(`برداشت ${harvest.label}`, `Harvest, ${harvest.label.charAt(0).toLowerCase()}${harvest.label.slice(1)}`) : t("ترکیبی، بی برداشت جدا", "A blend, no single harvest")}
          </p>
          <div className="mt-4 flex h-20 items-end sm:h-24 gap-1 lg:h-32">
            {months[lang].map((m, i) => (
              <span key={m} className="grow relative h-full flex-1 origin-bottom" style={{ "--i": i } as React.CSSProperties}>
                <span className={cn("absolute inset-x-0 bottom-0 rounded-[4px] transition-[height,background-color] duration-700 ease-settle", i === here ? "h-full bg-[linear-gradient(to_top,#fdd37a,#fbb41f)]" : "h-1.5 bg-secondary")} />
              </span>
            ))}
          </div>
          <p className="mt-2 flex justify-between text-xs text-muted-foreground">
            <span>{months[lang][0]}</span>
            <span>{months[lang][11]}</span>
          </p>
        </div>
      </m.div>

      <m.div style={jar} className="absolute start-0 top-[14%] z-10 w-[62%] max-w-[20rem] lg:start-[2%] lg:top-[17%]">
        <div className="panel rise p-2.5 shadow-floating lg:p-3" style={{ "--i": 6 } as React.CSSProperties}>
          <div {...roomProps(roomFor(card))} className="room relative aspect-[0.98] overflow-hidden rounded-md">
            {honeys.map((h) => (
              <span
                key={h.card.id}
                className={cn("absolute inset-x-0 bottom-[9%] mx-auto block w-[56%] transition-[opacity,translate] duration-600 ease-settle", h === now ? "opacity-100" : "translate-y-3 opacity-0")}
              >
                <Jar src={cutoutFor(h.card.slug)!} sizes="(min-width: 1024px) 14rem, 9rem" eager flies={false} />
              </span>
            ))}
          </div>
          <div className="px-1.5 pt-3 pb-1.5">
            <p className="flex items-baseline justify-between gap-2 leading-snug">
              <span className="font-bold lg:text-lg">{card.short}</span>
              <span className="text-xs text-muted-foreground lg:text-sm">{grade.name[lang]}</span>
            </p>
            <span className="relative mt-3 block h-2.5 rounded-full" style={{ background: scaleGradient(lang) }}>
              <span
                className="absolute top-1/2 -ms-2.5 size-5 -translate-y-1/2 rounded-full border-[3px] border-white shadow-[0_2px_8px_rgb(104_66_8/0.5)] transition-[inset-inline-start,background-color] duration-700 ease-settle"
                style={{ insetInlineStart: `${scalePosition(card.pfund!)}%`, background: grade.swatch }}
              />
            </span>
          </div>
        </div>
      </m.div>

      <m.div style={table} className="absolute end-[2%] bottom-0 z-20 w-[58%] max-w-[17rem]">
        <div className="panel rise p-2.5 shadow-floating" style={{ "--i": 7 } as React.CSSProperties}>
          <span className="relative block aspect-[2.3] overflow-hidden rounded-md">
            <Photo src="/images/fa/sofreh.webp" alt="" sizes="(min-width: 640px) 16rem, 12.5rem" loading="eager" />
          </span>
          <p className="flex items-start gap-2.5 px-1 pt-3 pb-1 text-[0.8125rem] leading-relaxed lg:text-[0.9375rem]">
            <Utensils className="mt-1 size-4 shrink-0 text-brand" strokeWidth={2} />
            <span>
              <b>{t("همراه خوبِ", "Good with")}</b> {lang === "en" ? goodWith.toLowerCase() : goodWith}
            </span>
          </p>
        </div>
      </m.div>
    </div>
  );
}
