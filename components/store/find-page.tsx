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
import { Edge } from "./edge";
import { Reasons, WishSentence } from "./finder";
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
  const room = roomFor(card);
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
      <section data-product data-opens={room.tone === "dark" ? "dark" : undefined} {...roomProps(room)} aria-labelledby="find" className="room room-shift relative mt-[calc(var(--header-h)*-1)] overflow-hidden pt-(--header-h)">
        <div className="shell grid grid-cols-[minmax(0,1fr)] gap-x-10 pt-6 pb-[clamp(5rem,10vw,9rem)] md:pt-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-center">
          <div className="relative z-2">
            <h1 id="find" className="text-d4 text-muted-foreground">
              {t("عسل خودتان را پیدا کنید", "Find your honey")}
            </h1>
            <WishSentence wish={wish} onChange={set} className="mt-3 max-w-[19ch] text-[clamp(2rem,1.1rem+3.6vw,4.75rem)] leading-[1.6] lg:-me-20 ltr:leading-[1.28]" />
          </div>
          <div className="relative mx-auto mt-6 aspect-square w-[84%] max-w-[36rem] lg:mt-0 lg:w-full">
            <span aria-hidden className="pebble-2 absolute inset-[3%] bg-(--glow)" />
            <div className="absolute inset-x-[19%] bottom-[9%]">{picture(card.slug, "(min-width: 1024px) 26rem, 60vw", true)}</div>
          </div>
          <div className="relative z-2 mt-6 lg:mt-2">
            <AnimatePresence initial={false} mode="popLayout">
              <motion.div key={card.id} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: 0.14 } }} transition={{ duration: 0.6, ease: settle }} className="grid gap-x-12 gap-y-5 sm:grid-cols-2">
                <div>
                  <h2 className="text-d2" role="status">
                    <span className="sr-only">{t("بهترین انتخاب: ", "Best match: ")}</span>
                    <ProductLink slug={card.slug} onCarry={() => open(card.slug)} className="decoration-2 underline-offset-[0.2em] hover:underline">
                      {card.short}
                    </ProductLink>
                  </h2>
                  {card.tasting && <p className="mt-1.5 text-lg text-muted-foreground">{card.tasting}</p>}
                  <SizeWords product={card} value={variantId} onChange={(v) => setChosen({ ...chosen, [card.id]: v })} className="mt-4 -ms-2.5 justify-start!" />
                  <AddButton product={card} variantId={variantId} label={t("افزودن", "Add")} price className="mt-3 h-14 w-full max-w-72 px-6" />
                </div>
                <Reasons reasons={best.reasons} className="content-start text-lg sm:pt-3" />
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="mt-10 lg:mt-6 lg:self-end">
            <h2 className="text-[0.9375rem] text-muted-foreground lg:text-center">{t("بعد از آن", "Next best")}</h2>
            <ol className="no-scrollbar -mx-5 mt-2 flex items-end gap-3 overflow-x-auto px-5 pb-3 md:mx-0 md:px-0 lg:gap-4">
              {rest.slice(0, 5).map(({ honey, reasons }) => (
                <motion.li layout="position" key={honey.card.id} transition={glide} className="w-24 shrink-0 text-center lg:w-auto lg:min-w-0 lg:flex-1">
                  <ProductLink slug={honey.card.slug} onCarry={() => open(honey.card.slug)} title={(reasons.find((r) => !r.ok) ?? reasons[0])?.text} className="group block">
                    <span className="block px-[8%] transition-transform duration-600 ease-settle group-hover:-translate-y-2">{picture(honey.card.slug, "6rem", false)}</span>
                    <span className="mt-3 block text-[0.9375rem] leading-snug decoration-1 underline-offset-4 group-hover:underline">{honey.card.short}</span>
                  </ProductLink>
                </motion.li>
              ))}
            </ol>
          </div>
        </div>
        <Edge shape="lean" className="text-cream" />
      </section>

      <section aria-labelledby="compare" className="pt-[clamp(3rem,6vw,6rem)] pb-[clamp(4.5rem,2.75rem+6vw,9rem)]">
        <div className="shell">
          <div className="grid items-end gap-x-16 gap-y-3 lg:grid-cols-2">
            <h2 id="compare" className="text-d2">
              {t("همه کنار هم", "Side by side")}
            </h2>
            <p className="max-w-[54ch] text-lg text-muted-foreground lg:justify-self-end">
              {t("از روشن‌ترین تا تیره‌ترین؛ اینکه هرکدام چه مزه‌ای دارد و با چه می‌چسبد.", "From the palest to the darkest, with what each one tastes of and what we’d eat it with.")}
            </p>
          </div>
        </div>
        <div className="no-scrollbar relative mt-8 overflow-x-auto md:mt-12" tabIndex={0} role="region" aria-labelledby="compare">
          <table className="mx-auto w-full max-w-[88rem] min-w-[72rem] table-fixed border-separate border-spacing-0 text-start">
            <colgroup>
              <col className="w-34" />
              {honeys.map((h) => (
                <col key={h.card.id} />
              ))}
              <col className="w-5 md:w-8 xl:w-12" />
            </colgroup>
            <thead>
              <tr>
                <td />
                {honeys.map(({ card: c }, i) => (
                  <th key={c.id} scope="col" className="px-2.5 pb-5 text-start font-normal">
                    <Link href={`/shop/${c.slug}`} className="group block">
                      <span {...roomProps(roomFor(c))} className={cn("room room-light flex aspect-square items-end justify-center overflow-hidden pb-[10%]", ["pebble", "pebble-2", "pebble-3", "pebble-4"][i % 4])}>
                        <Jar src={cutoutFor(c.slug)!} sizes="10rem" className="w-[66%] transition-transform duration-600 ease-settle group-hover:-translate-y-2" />
                      </span>
                      <span className="mt-4 block text-center heading text-d4 decoration-honey decoration-2 underline-offset-6 group-hover:underline">{c.short}</span>
                    </Link>
                  </th>
                ))}
                <td />
              </tr>
            </thead>
            <tbody className="align-top text-[0.9375rem] leading-relaxed">
              <Row label={t("رنگ", "Colour")} honeys={honeys} best={card.id}>
                {(h) => (
                  <span className="flex items-start gap-2">
                    <span aria-hidden className="mt-1.5 size-3.5 shrink-0 rounded-full ring-1 ring-bark/20" style={{ background: gradeFor(h.card.pfund!).swatch }} />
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
                <td />
                {honeys.map(({ card: c }) => (
                  <td key={c.id} data-product className="px-2.5 pt-5">
                    <AddButton product={c} compact variant="outline" size="default" className="w-full" />
                  </td>
                ))}
                <td />
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

/** The honey the sentence picked is marked all the way down, so the table answers the same question. */
function Row({ label, honeys, best, children }: { label: string; honeys: FinderHoney[]; best: string; children: (h: FinderHoney) => React.ReactNode }) {
  const t = useTwo();
  return (
    <tr className="group/row">
      <th scope="row" className="sticky start-0 z-1 bg-[linear-gradient(to_left,var(--background)_80%,transparent)] py-3 ps-5 pe-4 text-start font-medium md:ps-8 xl:ps-12 ltr:bg-[linear-gradient(to_right,var(--background)_80%,transparent)]">
        {label}
      </th>
      {honeys.map((h) => (
        <td key={h.card.id} className={cn("px-4 py-3 transition-colors duration-500 group-first/row:rounded-t-[2rem] group-first/row:pt-5 group-nth-last-2/row:rounded-b-[2rem] group-nth-last-2/row:pb-5", h.card.id === best && "bg-wax")}>
          {children(h) || <span className="text-muted-foreground">{t("ثبت نشده", "Not recorded")}</span>}
        </td>
      ))}
      <td />
    </tr>
  );
}
