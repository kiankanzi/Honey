"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { CardProduct } from "@/lib/card";
import { cutoutFor, roomFor, roomProps } from "@/lib/honey";
import type { ImageRef } from "@/lib/types";
import { cn } from "@/lib/utils";
import { AddButton } from "./add-button";
import { ColourLine } from "./colour-line";
import { Edge } from "./edge";
import { Carried, Jar } from "./jar";
import { Link, useLang, useTwo } from "./lang";
import { settle } from "./motion";
import { Photo } from "./photo";
import { firstSize, Purchase, SizeWords } from "./purchase";
import { jarScale } from "./quick-view";
import { Stars } from "./stars";

type View = { kind: "jar"; src: string; alt: string } | ({ kind: "photo" } & ImageRef);

/** Where each tasting note stands around the jar on a wide screen. */
const around = ["start-0 top-[13%]", "end-0 top-[37%] text-end", "start-[3%] bottom-[17%]", "end-[4%] bottom-[8%] text-end"];

/**
 * The first screen of a product. The jar stands in its own light with what it tastes of around it,
 * grows with the size you choose, and can be swiped aside for the photographs.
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
  const room = roomFor(product);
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
      <section
        data-product
        data-opens={room.tone === "dark" ? "dark" : undefined}
        data-own-bar
        {...roomProps(room)}
        aria-labelledby="product-name"
        className="room relative mt-[calc(var(--header-h)*-1)] overflow-hidden pt-(--header-h)"
      >
        <div className="shell pt-3 lg:pt-5">{crumbs}</div>
        <div className="shell grid gap-x-10 gap-y-7 pt-5 pb-[clamp(5.5rem,11vw,10rem)] lg:min-h-[min(100svh,58rem)] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center lg:pt-2 xl:gap-x-16">
          <div className="grid gap-y-8 max-lg:contents">
            <div>
              <h1 id="product-name" className="rise text-d1 [--i:0]">
                {product.name}
              </h1>
              <p className="rise mt-3 max-w-[40ch] text-lg text-pretty text-muted-foreground [--i:1] lg:mt-5 lg:text-xl lg:leading-[1.8]">{product.summary}</p>
              {product.rating && (
                <a href={`#reviews-${product.slug}`} className="mt-3 inline-block">
                  <Stars lang={lang} average={product.rating.average} count={product.rating.count} />
                </a>
              )}
            </div>
            <div ref={buy} className="rise max-w-md [--i:2] max-lg:order-1 max-sm:max-w-none">
              <h2 className="sr-only">{t(`خرید ${product.name}`, `Buy ${product.name}`)}</h2>
              <Purchase product={product} variantId={variantId} onVariant={setVariantId} qty={qty} onQty={setQty} />
              <p className="mt-1 text-[0.9375rem] text-pretty text-muted-foreground">{shipping}</p>
            </div>
          </div>

          <div className="relative">
            <motion.div
              className="relative mx-auto aspect-square w-full max-w-[24rem] touch-pan-y lg:max-w-[min(100%,min(74svh,44rem))]"
              drag={views.length > 1 ? "x" : false}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.16}
              dragSnapToOrigin
              onDragEnd={(_, i) => {
                if (Math.abs(i.offset.x) > 48 || Math.abs(i.velocity.x) > 400) go(at + (i.offset.x > 0 ? 1 : -1) * forward);
              }}
            >
              <span aria-hidden className="pebble absolute inset-[4%] bg-(--glow) lg:inset-[7%]" />
              <Carried slug={product.slug} active>
                <div className="absolute inset-0">
                  <AnimatePresence initial={false} custom={turn}>
                    <motion.div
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
                      className={cn("absolute", view.kind === "jar" ? "inset-0 flex items-end justify-center pb-[9%]" : "pebble inset-[4%] overflow-hidden bg-(--glow) lg:inset-[7%]")}
                    >
                      {view.kind === "jar" ? (
                        <motion.div className="w-[66%] origin-bottom lg:w-[60%]" initial={false} animate={{ scale: jarScale(product, variantId) }} transition={{ duration: 0.7, ease: settle }}>
                          <Jar src={view.src} alt={view.alt} sizes="(min-width: 1024px) 30rem, 17rem" eager />
                        </motion.div>
                      ) : (
                        <Photo src={view.src} alt={view.alt} loading="eager" fetchPriority="high" quality={85} draggable={false} sizes="(min-width: 1024px) 42rem, 24rem" />
                      )}
                    </motion.div>
                  </AnimatePresence>
                </div>
              </Carried>
              {notes.length > 0 && (
                <ul aria-label={t("مزه", "Tastes of")} className={cn("pointer-events-none absolute -inset-x-[4%] inset-y-0 transition-opacity duration-500 max-lg:hidden", view.kind === "photo" && "opacity-0")}>
                  {notes.slice(0, 4).map((n, i) => (
                    <li key={n} className={cn("absolute", around[i])}>
                      <span className="rise block heading max-w-[9ch] text-d3 text-balance" style={{ "--i": i + 4 } as React.CSSProperties}>
                        {n}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </motion.div>
            {notes.length > 0 && (
              <p className="mt-1 text-center lg:hidden">
                <span className="sr-only">{t("مزه: ", "Tastes of: ")}</span>
                <span className="heading text-d4 text-balance">{product.tasting}</span>
              </p>
            )}
            {views.length > 1 && (
              <div role="group" aria-label={t("عکس‌ها", "Pictures")} className="mt-4 flex justify-center gap-3 lg:mt-0">
                {views.map((v, i) => (
                  <button
                    key={v.kind + v.src}
                    type="button"
                    aria-pressed={i === at}
                    aria-label={v.kind === "jar" ? t("شیشه", "The jar") : t(`عکس: ${v.alt}`, `Photo: ${v.alt}`)}
                    onClick={() => go(i)}
                    className={cn(
                      "relative size-14 overflow-hidden rounded-full bg-(--glow) transition-[box-shadow,opacity] duration-400 ease-settle",
                      i === at ? "shadow-[0_0_0_3px_var(--wall),0_0_0_5px_var(--foreground)]" : "opacity-75 hover:opacity-100",
                    )}
                  >
                    {v.kind === "jar" ? <Jar src={v.src} sizes="56px" className="mx-auto w-9" flies={false} /> : <Photo src={v.src} alt="" sizes="56px" />}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
        <Edge shape="swell" className="text-cream" />
      </section>

      <AnimatePresence>
        {past && (
          <motion.div
            data-product
            initial={{ y: "140%" }}
            animate={{ y: 0 }}
            exit={{ y: "140%" }}
            transition={{ duration: 0.45, ease: settle }}
            className="fixed inset-x-2.5 bottom-[calc(0.625rem+env(safe-area-inset-bottom))] z-40 flex items-center gap-2 rounded-full bg-milk p-1.5 ps-2.5 shadow-[0_24px_44px_-20px_rgb(51_32_15/0.6),0_2px_8px_-2px_rgb(51_32_15/0.2)] lg:hidden"
          >
            {product.variants.length > 1 ? (
              <SizeWords product={product} value={variantId} onChange={setVariantId} className="flex-nowrap" />
            ) : (
              <p className="line-clamp-1 min-w-0 flex-1 ps-2 text-[0.9375rem] font-medium">{product.name}</p>
            )}
            <AddButton product={product} variantId={variantId} qty={qty} label={t("افزودن", "Add")} price={product.variants.length < 3} compact={product.variants.length > 2} className="h-12 min-w-0 flex-1 px-4" />
          </motion.div>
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
    <div className={cn("shell grid grid-cols-2 items-center gap-x-6 gap-y-7 lg:grid-cols-[13rem_minmax(0,1fr)_13rem] lg:gap-x-14", className)}>
      <Neighbour product={lighter} way="lighter" />
      <ColourLine lang={lang} mm={product.pfund} className="max-lg:order-first max-lg:col-span-2" />
      <Neighbour product={darker} way="darker" />
    </div>
  );
}

function Neighbour({ product, way }: { product: CardProduct | null; way: "lighter" | "darker" }) {
  const t = useTwo();
  const back = way === "lighter";
  if (!product) return <p className={cn("text-pretty text-muted-foreground", !back && "text-end")}>{back ? t("روشن‌ترین عسل ما", "Our palest honey") : t("تیره‌ترین عسل ما", "Our darkest honey")}</p>;
  const Arrow = back ? ArrowLeft : ArrowRight;
  return (
    <Link href={`/shop/${product.slug}`} className={cn("group flex items-center gap-3 md:gap-4", !back && "flex-row-reverse text-end")}>
      <span {...roomProps(roomFor(product))} className="room pebble-2 flex size-18 shrink-0 items-end justify-center overflow-hidden bg-(--glow) pb-1 md:size-22">
        <Jar src={cutoutFor(product.slug) ?? product.images[0].src} sizes="4rem" flies={false} className="w-13 transition-transform duration-600 ease-settle group-hover:-translate-y-1.5 md:w-16" />
      </span>
      <span className="leading-tight">
        <span className={cn("flex items-center gap-1 text-[0.9375rem] text-muted-foreground", !back && "justify-end")}>
          {back && <Arrow className="flip size-4" strokeWidth={1.5} aria-hidden />}
          {back ? t("روشن‌تر", "Lighter") : t("تیره‌تر", "Darker")}
          {!back && <Arrow className="flip size-4" strokeWidth={1.5} aria-hidden />}
        </span>
        <span className="mt-1 block heading text-d4 decoration-honey decoration-2 underline-offset-6 group-hover:underline">{product.short}</span>
      </span>
    </Link>
  );
}
