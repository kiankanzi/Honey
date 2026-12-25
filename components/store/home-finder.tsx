"use client";

import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import { firstWish, rank, wishQuery, type FinderHoney, type Wish } from "@/lib/finder";
import { cutoutFor, roomFor, roomProps } from "@/lib/honey";
import { number } from "@/lib/i18n";
import { AddButton } from "./add-button";
import { Reasons, WishSentence } from "./finder";
import { Carried, Jar, ProductLink, useCarried } from "./jar";
import { Link, useLang, useTwo } from "./lang";
import { settle } from "./motion";
import { Photo } from "./photo";

/** One sentence at the breakfast cloth. Fill in what you like, and the jar that fits is put down beside it. */
export function HomeFinder({ honeys }: { honeys: FinderHoney[] }) {
  const lang = useLang();
  const t = useTwo();
  const [wish, setWish] = useState<Wish>(firstWish);
  const [carried, carry] = useCarried();
  const [best] = useMemo(() => rank(lang, honeys, wish), [lang, honeys, wish]);
  const { card } = best.honey;

  return (
    <section aria-labelledby="finder" className="relative overflow-x-clip py-[clamp(3rem,7vw,7rem)]">
      <div className="mx-auto grid max-w-[110rem] items-center gap-y-6 lg:grid-cols-[minmax(0,6fr)_minmax(0,7fr)]">
        <div className="shell relative z-10 lg:ps-[max(3rem,calc((100vw-82rem)/2))] lg:pe-0">
          <h2 id="finder" className="text-d4 text-amber-ink">
            {t("عسل خودتان را پیدا کنید", "Find your honey")}
          </h2>
          <WishSentence wish={wish} onChange={setWish} className="mt-3 text-[clamp(1.875rem,1.1rem+2.9vw,3.875rem)] leading-[1.62] lg:-me-24 ltr:leading-[1.3]" />
          <div data-product className="mt-8 flex items-end gap-5 lg:mt-10 lg:gap-8">
            <div {...roomProps(roomFor(card))} className="room room-shift room-light pebble-3 relative flex aspect-square w-[42%] max-w-64 shrink-0 items-end justify-center pb-[5%]">
              <AnimatePresence initial={false} mode="popLayout">
                <motion.div
                  key={card.id}
                  initial={{ opacity: 0, x: lang === "fa" ? 40 : -40 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: lang === "fa" ? -40 : 40 }}
                  transition={{ duration: 0.55, ease: settle }}
                  className="w-[74%]"
                >
                  <Carried slug={card.slug} active={carried}>
                    <Jar src={cutoutFor(card.slug)!} sizes="12rem" />
                  </Carried>
                </motion.div>
              </AnimatePresence>
            </div>
            <div className="min-w-0 flex-1 pb-1">
              <p role="status" className="heading text-d3">
                <ProductLink slug={card.slug} onCarry={carry} className="decoration-1 underline-offset-[0.2em] hover:underline">
                  {card.name}
                </ProductLink>
              </p>
              <Reasons reasons={best.reasons} className="mt-2.5 text-[0.9375rem] max-sm:hidden" />
              <p className="mt-1 leading-relaxed text-muted-foreground sm:hidden">{best.reasons[0]?.text}</p>
              <AddButton product={card} price className="mt-4 h-13 max-w-full px-5 max-sm:w-full lg:min-w-60" label={t("افزودن", "Add")} />
            </div>
          </div>
          <Link href={`/find?${wishQuery(wish)}`} className="textlink mt-7 inline-block py-1.5 font-medium">
            {t(`مقایسهٔ هر ${number(lang, honeys.length)} عسل`, `Compare all ${honeys.length} honeys`)}
          </Link>
        </div>
        <div className="relative max-lg:order-first max-lg:-mb-2 lg:-ms-6">
          <div data-reveal="fill" className="relative aspect-[1.25] overflow-hidden bg-wax rounded-[0_0_48%_52%/0_0_26%_18%] lg:aspect-[1.02] lg:rounded-s-[46%_54%_50%_50%/52%_50%_50%_48%] rtl:lg:rounded-[0_44%_52%_0/0_52%_48%_0] ltr:lg:rounded-[44%_0_0_52%/52%_0_0_48%]">
            <Photo src="/images/fa/sofreh.webp" alt={t("سفرهٔ صبحانه با نان، پنیر، گردو، سبزی، چای و یک کاسه عسل", "A breakfast cloth with flatbread, cheese, walnuts, herbs, tea and a bowl of honey")} sizes="(min-width: 1024px) 56vw, 100vw" className="drift" />
          </div>
        </div>
      </div>
    </section>
  );
}
