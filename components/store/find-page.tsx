"use client";

import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import { rank, wishFrom, wishQuery, type FinderHoney, type Wish } from "@/lib/finder";
import { money } from "@/lib/format";
import { cutoutFor, gradeFor, roomFor, roomProps } from "@/lib/honey";
import { localPath, number } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { AddButton } from "./add-button";
import { Questions, Reasons } from "./finder";
import { SectionHead } from "./heading";
import { Carried, Jar, ProductLink, useCarried } from "./jar";
import { Link, useLang, useTwo } from "./lang";
import { settle } from "./motion";
import { firstSize, SizeWords } from "./purchase";

const glide = { duration: 0.85, ease: settle } as const;

/**
 * The finder with its answer kept in the address, so a result can be sent to someone. The page takes
 * the colour of the honey that fits best. When the sentence changes, the jars change places.
 */
export function FindPage({ honeys, harvest }: { honeys: FinderHoney[]; harvest: Record<string, string> }) {
  const lang = useLang();
  const t = useTwo();
  const wish = wishFrom(useSearchParams());
  const set = (w: Wish) => window.history.replaceState(null, "", `${localPath(lang, "/find")}?${wishQuery(w)}`);
  const [chosen, setChosen] = useState<Record<string, string>>({});
  const [opened, setOpened] = useState<string | null>(null);
  const [carried, carry] = useCarried();
  const { use, taste, texture } = wish;
  const [best, ...rest] = useMemo(() => rank(lang, honeys, { use, taste, texture }), [lang, honeys, use, taste, texture]);
  if (!best) return null;
  const { card } = best.honey;
  const variantId = chosen[card.id] ?? firstSize(card);
  const open = (slug: string) => {
    setOpened(slug);
    carry();
  };
  const picture = (slug: string, sizes: string, main: boolean) => (
    <motion.div layoutId={`match-${slug}`} transition={glide} className="w-full">
      <Carried slug={slug} active={carried && opened === slug}>
        <Jar src={cutoutFor(slug)!} sizes={sizes} flies={main} eager={main} />
      </Carried>
    </motion.div>
  );

  return (
    <>
      <div className="shell pt-10 pb-8 md:pt-14 md:pb-10">
        <h1 className="rise underlined text-d1">{t("عسل خودتان را پیدا کنید", "Find your honey")}</h1>
        <p className="rise mt-5 max-w-[54ch] text-[1.0625rem] text-pretty text-muted-foreground" style={{ "--i": 1 } as React.CSSProperties}>
          {t("سه پرسش را جواب بدهید. شیشه‌ها به ترتیبی که به شما می‌خورند جا عوض می‌کنند.", "Answer three questions. The jars change places until the one that suits you is in front.")}
        </p>
      </div>

      <section aria-label={t("پاسخ شما و بهترین عسل", "Your answers and the best match")} className="shell grid grid-cols-[minmax(0,1fr)] items-start gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-5">
        <div className="panel p-4 shadow-floating! md:p-7">
          <Questions wish={wish} onChange={set} />
        </div>

        <div className="grid grid-cols-[minmax(0,1fr)] gap-3 lg:gap-5">
          <div data-product className="panel grid gap-x-7 gap-y-5 p-2.5 shadow-floating! sm:grid-cols-[minmax(0,0.85fr)_minmax(0,1fr)]">
            <div {...roomProps(roomFor(card))} className="room flex aspect-[1.35] items-end justify-center overflow-hidden rounded-md pb-[8%] sm:aspect-auto sm:min-h-[21rem]">
              <div className="w-[46%] sm:w-[68%]">{picture(card.slug, "(min-width: 1024px) 16rem, 45vw", true)}</div>
            </div>
            <AnimatePresence initial={false} mode="popLayout">
              <motion.div key={card.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: 0.14 } }} transition={{ duration: 0.6, ease: settle }} className="px-2 pb-2.5 sm:py-5 sm:pe-5">
                <h2 className="text-d3" role="status">
                  <span className="sr-only">{t("بهترین انتخاب: ", "Best match: ")}</span>
                  <ProductLink slug={card.slug} onCarry={() => open(card.slug)} className="underline-offset-[0.2em] hover:underline">
                    {card.name}
                  </ProductLink>
                </h2>
                {card.tasting && <p className="text-muted-foreground">{card.tasting}</p>}
                <Reasons reasons={best.reasons} className="mt-4 text-[0.9375rem]" />
                <SizeWords product={card} value={variantId} onChange={(v) => setChosen({ ...chosen, [card.id]: v })} className="mt-5" />
                <AddButton product={card} variantId={variantId} label={t("افزودن به سبد", "Add to cart")} price className="mt-3 w-full px-5" />
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="panel p-4">
            <h2 className="font-bold">{t("بعد از آن", "Next best")}</h2>
            <ol className="mt-3 grid grid-cols-5 gap-2 md:gap-3">
              {rest.slice(0, 5).map(({ honey, reasons }) => (
                <motion.li layout="position" key={honey.card.id} transition={glide} className="min-w-0 text-center">
                  <ProductLink slug={honey.card.slug} onCarry={() => open(honey.card.slug)} title={(reasons.find((r) => !r.ok) ?? reasons[0])?.text} className="group block">
                    <span {...roomProps(roomFor(honey.card))} className="room flex aspect-square items-end justify-center rounded-md px-[14%] pb-[10%]">
                      {picture(honey.card.slug, "6rem", false)}
                    </span>
                    <span className="mt-1.5 block text-xs leading-snug font-semibold underline-offset-4 group-hover:underline sm:text-sm">{honey.card.short}</span>
                  </ProductLink>
                </motion.li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section aria-labelledby="compare" className="shell section">
        <SectionHead id="compare" title={t("همه کنار هم", "Side by side")}>
          <p>{t("از روشن‌ترین تا تیره‌ترین؛ اینکه هرکدام چه مزه‌ای دارد و با چه می‌چسبد.", "From the palest to the darkest, with what each one tastes of and what we’d eat it with.")}</p>
        </SectionHead>
        <div className="panel no-scrollbar relative overflow-x-auto" tabIndex={0} role="region" aria-labelledby="compare">
          <table className="w-full min-w-[68rem] table-fixed border-separate border-spacing-0 text-start">
            <colgroup>
              <col className="w-28" />
              {honeys.map((h) => (
                <col key={h.card.id} />
              ))}
            </colgroup>
            <thead>
              <tr>
                <td className="sticky start-0 z-1 bg-card" />
                {honeys.map(({ card: c }) => (
                  <th key={c.id} scope="col" className={cn("px-2 pt-3 pb-3 text-start font-normal transition-colors duration-500", c.id === card.id && "bg-secondary")}>
                    <Link href={`/shop/${c.slug}`} className="group block">
                      <span {...roomProps(roomFor(c))} className="room flex aspect-[1.2] items-end justify-center overflow-hidden rounded-md pb-[8%]">
                        <Jar src={cutoutFor(c.slug)!} sizes="8rem" className="w-[54%]" />
                      </span>
                      <span className="mt-2.5 block px-1.5 font-bold underline-offset-4 group-hover:underline">{c.short}</span>
                    </Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="align-top text-[0.9375rem] leading-relaxed">
              <Row label={t("رنگ", "Colour")} honeys={honeys} best={card.id}>
                {(h) => (
                  <span className="flex items-start gap-2">
                    <span aria-hidden className="mt-1.5 size-3.5 shrink-0 rounded-full ring-1 ring-foreground/20" style={{ background: gradeFor(h.card.pfund!).swatch }} />
                    {t(`${gradeFor(h.card.pfund!).name.fa}، ${number(lang, h.card.pfund!)} میلی‌متر`, `${gradeFor(h.card.pfund!).name.en}, ${h.card.pfund} mm`)}
                  </span>
                )}
              </Row>
              <Row label={t("مزه", "Tastes of")} honeys={honeys} best={card.id}>
                {(h) => h.card.tasting}
              </Row>
              <Row label={t("همراه خوب", "Good with")} honeys={honeys} best={card.id}>
                {(h) => h.goodWith}
              </Row>
              <Row label={t("بافت", "Pours")} honeys={honeys} best={card.id}>
                {(h) => h.texture}
              </Row>
              <Row label={t("برداشت", "Harvest")} honeys={honeys} best={card.id}>
                {(h) => harvest[h.card.slug]}
              </Row>
              <Row label={t("قیمت", "Price")} honeys={honeys} best={card.id}>
                {(h) => (h.card.inStock ? t(`از ${money(lang, h.card.from)}`, `From ${money(lang, h.card.from)}`) : t("فعلاً تمام شده", "Sold out for now"))}
              </Row>
              <tr>
                <td className="sticky start-0 z-1 border-t bg-card" />
                {honeys.map(({ card: c }) => (
                  <td key={c.id} data-product className={cn("border-t px-2 py-3 transition-colors duration-500", c.id === card.id && "bg-secondary")}>
                    <AddButton product={c} compact variant="outline" size="default" className="w-full" />
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

/** The honey the answers picked is marked all the way down, so the table answers the same question. */
function Row({ label, honeys, best, children }: { label: string; honeys: FinderHoney[]; best: string; children: (h: FinderHoney) => React.ReactNode }) {
  const t = useTwo();
  return (
    <tr>
      <th scope="row" className="sticky start-0 z-1 border-t bg-card py-3 ps-4 pe-2 text-start font-bold">
        {label}
      </th>
      {honeys.map((h) => (
        <td key={h.card.id} className={cn("border-t px-3.5 py-3 transition-colors duration-500", h.card.id === best && "bg-secondary")}>
          {children(h) || <span className="text-muted-foreground">{t("ثبت نشده", "Not recorded")}</span>}
        </td>
      ))}
    </tr>
  );
}
