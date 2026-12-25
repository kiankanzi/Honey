"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { CardProduct } from "@/lib/card";
import { cutoutFor, roomFor, roomProps, shortName } from "@/lib/honey";
import type { ImageRef } from "@/lib/types";
import { cn } from "@/lib/utils";
import { AddButton } from "./add-button";
import { ColourLine } from "./colour-line";
import { Carried, Jar } from "./jar";
import { Photo } from "./photo";
import { firstSize, Purchase, Sizes } from "./purchase";
import { jarScale } from "./quick-view";
import { Stars } from "./stars";

type View = { kind: "jar"; src: string; alt: string } | ({ kind: "photo" } & ImageRef);

/**
 * The first screen of a product. The jar stands in the middle in its own light, grows with the size
 * you choose, and has the next lighter and darker honey on either side.
 */
export function ProductStage({
  product,
  images,
  neighbours,
  shipping,
  crumbs,
}: {
  product: CardProduct;
  images: ImageRef[];
  neighbours: { lighter: CardProduct | null; darker: CardProduct | null };
  shipping: string;
  crumbs: React.ReactNode;
}) {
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
  const notes = product.tasting?.split(/,\s*/).map((n) => n.charAt(0).toUpperCase() + n.slice(1)) ?? [];
  const go = (to: number) => {
    const next = Math.min(views.length - 1, Math.max(0, to));
    setTurn(next >= at ? 1 : -1);
    setAt(next);
  };

  // On a phone the price and button stay at hand once the full set has scrolled away.
  useEffect(() => {
    const el = buy.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setPast(!e.isIntersecting), { rootMargin: "-80px 0px -40px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section
      data-product
      data-opens={room.tone}
      data-own-bar
      {...roomProps(room)}
      aria-labelledby="product-name"
      className="room room-light -mt-(--header-h) overflow-hidden pt-(--header-h) [--light-y:38%]"
    >
      <div className="shell pt-3 lg:pt-4">{crumbs}</div>
      <div className="shell grid gap-x-10 gap-y-7 pt-5 pb-9 lg:min-h-[calc(min(100svh,56rem)-var(--header-h)-9.5rem)] lg:grid-cols-[minmax(0,10fr)_minmax(0,11fr)_minmax(0,11fr)] lg:items-center lg:py-6 xl:gap-x-16">
        <div className="max-lg:contents">
          <div>
            <h1 id="product-name" className="text-d2 lg:text-[clamp(2.75rem,4.4vw,4.5rem)] lg:leading-none">
              {product.name}
            </h1>
            <p className="mt-3 max-w-[40ch] text-lg leading-relaxed text-pretty text-muted-foreground lg:mt-5">{product.summary}</p>
            {product.rating && (
              <a href={`#reviews-${product.slug}`} className="mt-3 inline-block">
                <Stars average={product.rating.average} count={product.rating.count} />
              </a>
            )}
          </div>
          {notes.length > 0 && (
            <div className="max-lg:order-1 lg:mt-9">
              <h2 className="font-sans text-[0.9375rem] font-medium text-muted-foreground">Tastes of</h2>
              <ul className="mt-1.5">
                {notes.map((n) => (
                  <li key={n} className="border-b py-2 font-heading text-[1.375rem] leading-tight first:border-t">
                    {n}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div>
          <motion.div
            className="relative mx-auto aspect-square w-full max-w-[19rem] touch-pan-y sm:max-w-96 lg:max-w-[min(100%,54svh)]"
            drag={views.length > 1 ? "x" : false}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.16}
            dragSnapToOrigin
            onDragEnd={(_, i) => {
              if (Math.abs(i.offset.x) > 48 || Math.abs(i.velocity.x) > 400) go(at + (i.offset.x < 0 ? 1 : -1));
            }}
          >
            <Carried slug={product.slug} active>
              <div className="absolute inset-0">
                <AnimatePresence initial={false} custom={turn}>
                  <motion.div
                    key={view.kind + view.src}
                    custom={turn}
                    variants={{
                      enter: (d: number) => ({ opacity: 0, x: d * 36 }),
                      here: { opacity: 1, x: 0 },
                      leave: (d: number) => ({ opacity: 0, x: d * -36 }),
                    }}
                    initial="enter"
                    animate="here"
                    exit="leave"
                    transition={{ duration: 0.32 }}
                    className={cn("absolute inset-0", view.kind === "jar" ? "flex items-end justify-center pb-[5%]" : "jar-shape overflow-hidden")}
                  >
                    {view.kind === "jar" ? (
                      <motion.div
                        className="w-[82%] origin-bottom"
                        initial={false}
                        animate={{ scale: jarScale(product, variantId) }}
                        transition={{ type: "spring", duration: 0.55, bounce: 0.14 }}
                      >
                        <Jar src={view.src} alt={view.alt} sizes="(min-width: 1024px) 26rem, 19rem" eager />
                      </motion.div>
                    ) : (
                      <Photo
                        src={view.src}
                        alt={view.alt}
                        loading="eager"
                        fetchPriority="high"
                        quality={85}
                        draggable={false}
                        sizes="(min-width: 1024px) 28rem, 20rem"
                      />
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>
            </Carried>
          </motion.div>
          {views.length > 1 && (
            <div role="group" aria-label="Pictures" className="mt-4 flex justify-center gap-2.5">
              {views.map((v, i) => (
                <button
                  key={v.kind + v.src}
                  type="button"
                  aria-pressed={i === at}
                  aria-label={v.kind === "jar" ? "The jar" : `Photo: ${v.alt}`}
                  onClick={() => go(i)}
                  className={cn(
                    "relative size-14 overflow-hidden rounded-[10px_10px_18px_18px] bg-[color-mix(in_srgb,var(--foreground)_10%,transparent)] transition-shadow duration-200",
                    i === at && "shadow-[0_0_0_2px_var(--wall),0_0_0_4px_var(--foreground)]",
                  )}
                >
                  {v.kind === "jar" ? <Jar src={v.src} sizes="56px" className="mx-auto w-9" flies={false} /> : <Photo src={v.src} alt="" sizes="56px" />}
                </button>
              ))}
            </div>
          )}
        </div>

        <div ref={buy} className="rounded-2xl bg-card p-5 text-charcoal shadow-[0_24px_40px_-28px_rgb(37_20_8/0.65)] sm:p-7" style={ink}>
          <h2 className="sr-only">Buy {product.name}</h2>
          <Purchase product={product} variantId={variantId} onVariant={setVariantId} qty={qty} onQty={setQty} />
          <p className="mt-1 text-sm text-pretty text-muted-foreground">{shipping}</p>
        </div>
      </div>

      {product.pfund != null && (
        <div className="shell grid grid-cols-2 items-end gap-x-6 gap-y-5 pb-8 lg:grid-cols-[12rem_minmax(0,1fr)_12rem] lg:gap-x-12">
          <Neighbour product={neighbours.lighter} way="lighter" />
          <ColourLine mm={product.pfund} className="max-lg:order-first max-lg:col-span-2" />
          <Neighbour product={neighbours.darker} way="darker" />
        </div>
      )}

      <AnimatePresence>
        {past && (
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ duration: 0.28 }}
            style={ink}
            className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-3 border-t border-charcoal/12 bg-card px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] text-charcoal lg:hidden"
          >
            {product.variants.length > 1 ? (
              <Sizes product={product} value={variantId} size="md" onChange={setVariantId} />
            ) : (
              <p className="line-clamp-2 min-w-0 flex-1 text-[0.9375rem] leading-snug font-medium">{product.name}</p>
            )}
            <AddButton product={product} variantId={variantId} qty={qty} label="Add" price className="h-12 min-w-34 flex-1 px-4" />
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

function Neighbour({ product, way }: { product: CardProduct | null; way: "lighter" | "darker" }) {
  const back = way === "lighter";
  if (!product)
    return (
      <p className={cn("text-[0.9375rem] text-pretty text-muted-foreground", !back && "text-end")}>
        {back ? "Our palest honey" : "Our darkest honey"}
      </p>
    );
  const Arrow = back ? ArrowLeft : ArrowRight;
  return (
    <Link href={`/shop/${product.slug}`} className={cn("group flex items-center gap-3", !back && "flex-row-reverse text-end")}>
      <Jar
        src={cutoutFor(product.slug) ?? product.images[0].src}
        sizes="3rem"
        flies={false}
        className="w-11 shrink-0 transition-transform duration-300 ease-settle group-hover:-translate-y-1"
      />
      <span className="leading-tight">
        <span className={cn("flex items-center gap-1 text-sm text-muted-foreground", !back && "justify-end")}>
          {back && <Arrow className="size-3.5" aria-hidden />}
          A shade {way}
          {!back && <Arrow className="size-3.5" aria-hidden />}
        </span>
        <span className="mt-0.5 block font-heading text-xl decoration-1 underline-offset-4 group-hover:underline">{shortName(product.name)}</span>
      </span>
    </Link>
  );
}

/** Cards on top of a room keep the site's own colours. */
const ink = {
  "--foreground": "#252820",
  "--muted-foreground": "#5b624c",
  "--primary": "#263d30",
  "--primary-foreground": "#f7f4ec",
  "--muted": "#efe9dc",
  "--accent": "#e8e0cf",
  "--accent-foreground": "#252820",
  "--border": "rgb(37 40 32 / 0.14)",
  "--input": "rgb(37 40 32 / 0.32)",
  "--ring": "#263d30",
} as React.CSSProperties;
