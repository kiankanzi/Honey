"use client";

import { ArrowLeft, ArrowRight, Truck } from "lucide-react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { Activity, useEffect, useRef, useState } from "react";
import type { CardProduct } from "@/lib/card";
import { cutoutFor, roomFor, roomProps } from "@/lib/honey";
import type { ImageRef } from "@/lib/types";
import { cn } from "@/lib/utils";
import { AddButton } from "./add-button";
import { ColourLine } from "./colour-line";
import { Carried, Jar } from "./jar";
import { Link, useLang, useTwo } from "./lang";
import { settle } from "./motion";
import { Photo } from "./photo";
import { firstSize, jarScale, Purchase, SizeWords } from "./purchase";
import { Stars } from "./stars";

type View = { kind: "jar"; src: string; alt: string } | ({ kind: "photo" } & ImageRef);

/**
 * The first screen of a product: its pictures in one card, what it is and how to buy it beside them.
 * The jar grows with the size you choose, and can be swiped aside for the photographs.
 */
export function ProductStage({ product, images, shipping, crumbs }: { product: CardProduct; images: ImageRef[]; shipping: string; crumbs: React.ReactNode }) {
  const lang = useLang();
  const t = useTwo();
  const [variantId, setVariantId] = useState(() => firstSize(product));
  const [qty, setQty] = useState(1);
  const [at, setAt] = useState(0);
  const [turn, setTurn] = useState(1);
  const [past, setPast] = useState(false);
  const buy = useRef<HTMLDivElement>(null);
  const cutout = cutoutFor(product.slug);
  const views: View[] = [
    ...(cutout ? [{ kind: "jar" as const, src: cutout, alt: images[0]?.alt ?? product.name }] : []),
    ...images.map((i) => ({ kind: "photo" as const, ...i })),
  ];
  const view = views[at] ?? { kind: "photo" as const, src: "", alt: product.name };
  const notes = product.tasting?.split(/[,،]\s*/).map((n) => n.charAt(0).toUpperCase() + n.slice(1)) ?? [];
  const go = (to: number) => {
    const next = Math.min(views.length - 1, Math.max(0, to));
    setTurn(next >= at ? 1 : -1);
    setAt(next);
  };
  // Forward is towards the end of the line: left in Persian, right in English.
  const forward = lang === "fa" ? 1 : -1;

  // On a phone the price and button stay at hand once the full set has scrolled away.
  useEffect(() => {
    const el = buy.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setPast(!e.isIntersecting), { rootMargin: "-80px 0px 99999px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <>
      <section data-product data-own-bar aria-labelledby="product-name" className="shell pt-5 pb-8 md:pt-8 md:pb-10">
        {crumbs}
        <div className="mt-3 grid grid-cols-[minmax(0,1fr)] items-start gap-x-10 gap-y-5 lg:mt-4 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)]">
          <div className="panel p-2.5 shadow-floating!">
            <m.div
              className="relative aspect-[1.12] w-full touch-pan-y sm:aspect-[1.3] lg:aspect-[1.02] lg:max-h-[calc(100svh-15rem)]"
              drag={views.length > 1 ? "x" : false}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.16}
              dragSnapToOrigin
              onDragEnd={(_, i) => {
                if (Math.abs(i.offset.x) > 48 || Math.abs(i.velocity.x) > 400) go(at + (i.offset.x > 0 ? 1 : -1) * forward);
              }}
            >
              <Carried slug={product.slug} active>
                <div {...roomProps(roomFor(product))} className="room absolute inset-0 overflow-hidden rounded-lg">
                  <AnimatePresence initial={false} custom={turn}>
                    <m.div
                      key={view.kind + view.src}
                      custom={turn}
                      variants={{
                        enter: (d: number) => ({ opacity: 0, x: d * forward * -48 }),
                        here: { opacity: 1, x: 0 },
                        leave: (d: number) => ({ opacity: 0, x: d * forward * 48 }),
                      }}
                      initial="enter"
                      animate="here"
                      exit="leave"
                      transition={{ duration: 0.6, ease: settle }}
                      className={cn("absolute inset-0", view.kind === "jar" && "flex items-end justify-center pb-[8%]")}
                    >
                      {view.kind === "jar" ? (
                        <m.div className="aspect-square h-[82%] max-w-[64%] origin-bottom content-end" initial={false} animate={{ scale: jarScale(product, variantId) }} transition={{ duration: 0.7, ease: settle }}>
                          <Jar src={view.src} alt={view.alt} sizes="(min-width: 1024px) 19rem, 13.5rem" eager />
                        </m.div>
                      ) : (
                        <Photo src={view.src} alt={view.alt} loading="eager" fetchPriority="high" quality={85} draggable={false} sizes="(min-width: 1024px) 42rem, calc(100vw - 3.25rem)" />
                      )}
                    </m.div>
                  </AnimatePresence>
                </div>
              </Carried>
            </m.div>
            {views.length > 1 && (
              <div role="group" aria-label={t("عکس‌ها", "Pictures")} className="mt-2.5 flex gap-2">
                {views.map((v, i) => (
                  <button
                    key={v.kind + v.src}
                    type="button"
                    aria-pressed={i === at}
                    aria-label={v.kind === "jar" ? t("شیشه", "The jar") : t(`عکس: ${v.alt}`, `Photo: ${v.alt}`)}
                    onClick={() => go(i)}
                    className={cn(
                      "relative size-15 overflow-hidden rounded-[10px] bg-secondary transition-[box-shadow,opacity] duration-400 ease-settle md:size-18",
                      i === at ? "shadow-[0_0_0_2px_var(--card),0_0_0_4px_var(--primary)]" : "opacity-75 hover:opacity-100",
                    )}
                  >
                    {v.kind === "jar" ? <Jar src={v.src} sizes="2.75rem" className="mx-auto w-3/5" flies={false} /> : <Photo src={v.src} alt="" sizes="72px" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div>
            <h1 id="product-name" className="rise text-d1">
              {product.name}
            </h1>
            <p className="rise mt-2 max-w-[52ch] text-[1.0625rem] text-pretty text-muted-foreground" style={{ "--i": 1 } as React.CSSProperties}>
              {product.summary}
            </p>
            {product.rating && (
              <a href={`#reviews-${product.slug}`} className="mt-3 inline-block">
                <Stars lang={lang} average={product.rating.average} count={product.rating.count} />
              </a>
            )}
            {notes.length > 0 && (
              <ul aria-label={t("مزه", "Tastes of")} className="rise mt-4 flex flex-wrap gap-2" style={{ "--i": 2 } as React.CSSProperties}>
                {notes.map((n) => (
                  <li key={n} className="rounded-[10px] bg-secondary px-3 py-1.5 text-[0.9375rem] font-semibold text-secondary-foreground">
                    {n}
                  </li>
                ))}
              </ul>
            )}
            <div ref={buy} className="panel rise mt-5 p-4 shadow-floating! md:p-6" style={{ "--i": 3 } as React.CSSProperties}>
              {/* Comes alive in a turn of its own, after the pictures. */}
              <Activity>
                <div className="held [--held:20rem]">
                  <h2 className="sr-only">{t(`خرید ${product.name}`, `Buy ${product.name}`)}</h2>
                  <Purchase product={product} variantId={variantId} onVariant={setVariantId} qty={qty} onQty={setQty} />
                  <p className="mt-3 flex items-start gap-2.5 border-t pt-4 text-[0.9375rem] leading-relaxed text-pretty text-muted-foreground">
                    <Truck aria-hidden className="mt-1 size-4.5 shrink-0 text-brand" strokeWidth={2} />
                    {shipping}
                  </p>
                </div>
              </Activity>
            </div>
          </div>
        </div>
      </section>

      <AnimatePresence>
        {past && (
          <m.div
            data-product
            initial={{ y: "140%" }}
            animate={{ y: 0 }}
            exit={{ y: "140%" }}
            transition={{ duration: 0.45, ease: settle }}
            className="panel fixed inset-x-2.5 bottom-[calc(0.625rem+env(safe-area-inset-bottom))] z-40 flex items-center gap-2.5 p-2.5 shadow-floating! lg:hidden"
          >
            {product.variants.length > 1 ? (
              <SizeWords product={product} value={variantId} onChange={setVariantId} className="flex-nowrap" />
            ) : (
              <p className="line-clamp-1 min-w-0 flex-1 ps-1.5 font-bold">{product.name}</p>
            )}
            <AddButton product={product} variantId={variantId} qty={qty} label={t("افزودن", "Add")} price={product.variants.length < 3} compact={product.variants.length > 2} className="h-12 min-w-0 flex-1 px-4" />
          </m.div>
        )}
      </AnimatePresence>
    </>
  );
}

/** Where this honey sits on the colour scale, with the next one along in each direction. */
export function OnTheScale({ product, lighter, darker, className }: { product: CardProduct; lighter: CardProduct | null; darker: CardProduct | null; className?: string }) {
  const lang = useLang();
  if (product.pfund == null) return null;
  return (
    <div className={cn("later shell", className)}>
      <div className="panel grid grid-cols-2 items-center gap-x-4 gap-y-5 p-4 md:px-6 lg:grid-cols-[14rem_minmax(0,1fr)_14rem] lg:gap-x-10">
        <Neighbour product={lighter} way="lighter" />
        <ColourLine lang={lang} mm={product.pfund} className="max-lg:order-first max-lg:col-span-2" />
        <Neighbour product={darker} way="darker" />
      </div>
    </div>
  );
}

function Neighbour({ product, way }: { product: CardProduct | null; way: "lighter" | "darker" }) {
  const t = useTwo();
  const back = way === "lighter";
  if (!product) return <p className={cn("text-[0.9375rem] text-pretty text-muted-foreground", !back && "text-end")}>{back ? t("روشن‌ترین عسل ما", "Our palest honey") : t("تیره‌ترین عسل ما", "Our darkest honey")}</p>;
  const Arrow = back ? ArrowLeft : ArrowRight;
  return (
    <Link href={`/shop/${product.slug}`} className={cn("group flex items-center gap-3", !back && "flex-row-reverse text-end")}>
      <span {...roomProps(roomFor(product))} className="room flex size-16 shrink-0 items-end justify-center overflow-hidden rounded-md pb-1.5">
        <Jar src={cutoutFor(product.slug) ?? product.images[0].src} sizes="2.75rem" flies={false} className="w-11" />
      </span>
      <span className="leading-tight">
        <span className={cn("flex items-center gap-1 text-sm text-muted-foreground", !back && "justify-end")}>
          {back && <Arrow className="flip size-4" strokeWidth={2} aria-hidden />}
          {back ? t("روشن‌تر", "Lighter") : t("تیره‌تر", "Darker")}
          {!back && <Arrow className="flip size-4" strokeWidth={2} aria-hidden />}
        </span>
        <span className="mt-1 block font-bold underline-offset-4 group-hover:underline">{product.short}</span>
      </span>
    </Link>
  );
}
