"use client";

import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useMemo, useState } from "react";
import { firstWish, rank, wishQuery, type FinderHoney, type Wish } from "@/lib/finder";
import { cutoutFor, gradeFor, roomFor, roomProps, scaleColour } from "@/lib/honey";
import { number } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { AddButton } from "./add-button";
import { Questions, Reasons } from "./finder";
import { Go } from "./heading";
import { Carried, Jar, ProductLink, useCarried } from "./jar";
import { Link, useLang, useTwo } from "./lang";
import { settle } from "./motion";
import { Segment } from "./segment";

/** Answer on one side, the jar on the other. By three questions, or along the colour scale. */
export function HomeFinder({ honeys, start }: { honeys: FinderHoney[]; start: number }) {
  const lang = useLang();
  const t = useTwo();
  const [way, setWay] = useState("ask");
  const [wish, setWish] = useState<Wish>(firstWish);
  const [at, setAt] = useState(start);
  const best = useMemo(() => rank(lang, honeys, wish)[0], [lang, honeys, wish]);
  const honey = way === "ask" ? best.honey : honeys[at];
  const last = honeys.length - 1;
  const { card, goodWith, texture, harvest } = honey;

  return (
    <div className="panel grid overflow-hidden shadow-floating! lg:grid-cols-[minmax(0,1fr)_minmax(0,0.82fr)]">
      <div className="p-4 md:p-7">
        <Segment
          aria-label={t("راه پیدا کردن", "How to look")}
          value={way}
          onChange={setWay}
          items={[
            { value: "ask", label: t("با سه پرسش", "Three questions") },
            { value: "scale", label: t("از روی رنگ", "By colour") },
          ]}
          className="w-full"
        />
        {way === "ask" ? (
          <Questions wish={wish} onChange={setWish} className="mt-6" />
        ) : (
          <div className="mt-6">
            <p className="font-bold">{t("هرچه تیره‌تر، سنگین‌تر", "The darker, the heavier")}</p>
            <p className="mt-1 text-[0.9375rem] text-muted-foreground">{t("از روشن شروع کنید و جلو بروید.", "Start pale and work your way along.")}</p>
            <input
              type="range"
              min={0}
              max={last}
              step={1}
              value={at}
              onChange={(e) => setAt(Number(e.target.value))}
              aria-label={t("رنگ عسل، از روشن تا تیره", "Honey colour, from pale to dark")}
              aria-valuetext={`${card.name}${t("، ", ", ")}${gradeFor(card.pfund!).name[lang]}`}
              className="rail mt-6"
              style={
                {
                  "--track": `linear-gradient(to ${lang === "fa" ? "left" : "right"}, ${honeys.map((h, i) => `${scaleColour(h.card.pfund! / 130)} ${(i / last) * 100}%`).join(", ")})`,
                  "--thumb": gradeFor(card.pfund!).swatch,
                } as React.CSSProperties
              }
            />
            <div className="mt-2 grid grid-flow-col auto-cols-fr gap-1">
              {honeys.map((h, i) => (
                <button key={h.card.id} type="button" aria-pressed={i === at} onClick={() => setAt(i)} className={cn("rounded-[10px] px-0.5 pt-1 pb-1.5 text-center text-xs leading-snug transition-colors duration-300 md:text-sm", i === at ? "bg-secondary font-bold" : "text-muted-foreground hover:bg-muted")}>
                  <Jar src={cutoutFor(h.card.slug)!} sizes="5rem" flies={false} className="mx-auto mb-1.5 w-[70%] max-w-16" />
                  {h.card.short}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div data-product {...roomProps(roomFor(card))} className="room flex flex-col items-center justify-center border-t px-5 py-7 text-center md:p-8 lg:border-s lg:border-t-0">
        <AnimatePresence initial={false} mode="popLayout">
          <m.div
            key={card.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, transition: { duration: 0.12 } }}
            transition={{ duration: 0.6, ease: settle }}
            className="flex w-full flex-col items-center"
          >
            <Answer card={card} />
            <Reasons
              reasons={
                way === "ask"
                  ? best.reasons
                  : [harvest && t(`برداشت ${harvest.label}`, `Harvest, ${harvest.label.charAt(0).toLowerCase()}${harvest.label.slice(1)}`), texture, goodWith && t(`همراه خوبِ ${goodWith}`, `Good with ${goodWith.toLowerCase()}`)].filter((x) => !!x).map((text) => ({ ok: true, text: String(text) }))
              }
              className="mt-3 text-start text-[0.9375rem]"
            />
          </m.div>
        </AnimatePresence>
        <AddButton product={card} price className="mt-5 w-full max-w-sm px-5" label={t("افزودن به سبد", "Add to cart")} />
        <Link href={way === "ask" ? `/find?${wishQuery(wish)}` : "/find"} className="group mt-3 inline-flex items-center gap-2 py-1.5 font-bold text-brand">
          {t(`مقایسهٔ هر ${number(lang, honeys.length)} عسل`, `Compare all ${honeys.length} honeys`)}
          <Go />
        </Link>
      </div>
    </div>
  );
}

function Answer({ card }: { card: FinderHoney["card"] }) {
  const [carried, carry] = useCarried();
  return (
    <>
      <Carried slug={card.slug} active={carried}>
        <Jar src={cutoutFor(card.slug)!} sizes="(min-width: 1024px) 12rem, 8rem" className="w-32 md:w-44" />
      </Carried>
      <p role="status" className="heading mt-5 text-d3">
        <ProductLink slug={card.slug} onCarry={carry} className="underline-offset-[0.25em] hover:underline">
          {card.name}
        </ProductLink>
      </p>
    </>
  );
}
