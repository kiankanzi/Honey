"use client";

import { Eye, Plus } from "lucide-react";
import { lazy, Suspense, useState } from "react";
import type { CardProduct } from "@/lib/card";
import { cutoutFor, roomFor, roomProps } from "@/lib/honey";
import { cn } from "@/lib/utils";
import { AddButton } from "./add-button";
import { Carried, Jar, ProductLink, useCarried } from "./jar";
import { useLang, useTwo } from "./lang";
import { Photo } from "./photo";
import { LivePrice } from "./price";
import { firstSize, SizeWords } from "./purchase";
import { Stars } from "./stars";
import { WishlistButton } from "./wishlist-button";

const loadQuickView = () => import("./quick-view");
const QuickView = lazy(loadQuickView);

/** The list these cards stand in. */
export const productGrid = "grid gap-2.5 min-[360px]:grid-cols-2 md:gap-4 lg:grid-cols-3";

/**
 * A white card with the jar in a tint of its own colour. Pointing at it shows where the honey comes
 * from. The size can be chosen here, so the product needn't be opened to buy it.
 */
export function ProductCard({
  product,
  sizes = "(min-width: 1280px) 20rem, (min-width: 768px) 33vw, 50vw",
  headingLevel: Heading = "h3",
  priority,
  className,
}: {
  product: CardProduct;
  sizes?: string;
  headingLevel?: "h2" | "h3";
  priority?: boolean;
  className?: string;
}) {
  const lang = useLang();
  const t = useTwo();
  const [quick, setQuick] = useState(false);
  const [variantId, setVariantId] = useState(() => firstSize(product));
  const [carried, carry] = useCarried();
  const [first, second] = product.images;
  const cutout = cutoutFor(product.slug);
  const variant = product.variants.find((v) => v.id === variantId) ?? product.variants[0];
  const tag = !product.inStock ? t("تمام شده", "Sold out") : product.isSeasonal ? t("فصلی", "Seasonal") : null;
  const round = "absolute z-10 size-10 rounded-[10px] bg-card text-foreground shadow-lying hover:bg-secondary";

  return (
    <article data-product className={cn("panel panel-press group relative flex flex-col p-2 md:p-2.5", className)}>
      <div className="relative">
        <div {...roomProps(roomFor(product))} className="room relative aspect-square overflow-hidden rounded-md md:aspect-[1.12]">
          {cutout ? (
            <Carried slug={product.slug} active={carried}>
              <Jar src={cutout} alt={first?.alt ?? product.name} sizes="(min-width: 768px) 11rem, 28vw" eager={priority} className={cn("absolute! inset-x-0 bottom-[10%] mx-auto w-[62%] md:w-[54%]", !product.inStock && "opacity-60")} />
            </Carried>
          ) : (
            <Carried slug={product.slug} active={carried}>
              <Photo src={first?.src ?? ""} alt={first?.alt ?? product.name} sizes={sizes} loading={priority ? "eager" : "lazy"} className={cn(!product.inStock && "opacity-60")} />
            </Carried>
          )}
          {second && <Photo src={second.src} alt="" sizes={sizes} className="hidden opacity-0 transition-opacity duration-600 ease-settle group-hover:opacity-100 [@media(hover:hover)]:block" />}
        </div>
        {tag && <p className={cn("absolute start-2 top-2 z-3 rounded-[8px] px-2.5 py-1 text-xs font-bold text-foreground md:text-sm", product.inStock ? "bg-primary" : "bg-card shadow-lying")}>{tag}</p>}
        <WishlistButton productId={product.id} name={product.name} className={cn(round, "end-1.5 top-1.5 md:end-2 md:top-2")} />
        <button
          type="button"
          aria-label={t(`نگاه سریع به ${product.name}`, `Quick view of ${product.name}`)}
          onPointerEnter={loadQuickView}
          onFocus={loadQuickView}
          onClick={() => setQuick(true)}
          className={cn(round, "end-2 top-14 grid place-items-center transition-[opacity,background-color] duration-300 focus-visible:opacity-100 max-md:hidden [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-focus-within:opacity-100 [@media(hover:hover)]:group-hover:opacity-100")}
        >
          <Eye className="size-5" strokeWidth={1.75} />
        </button>
      </div>

      <div className="flex flex-1 flex-col px-1 pt-3 pb-1 md:px-2 md:pt-4 md:pb-1.5">
        <Heading className="text-base leading-snug font-bold! md:text-d4">
          <ProductLink slug={product.slug} onCarry={carry} className="cover-link">
            {product.name}
          </ProductLink>
        </Heading>
        <p className="mt-0.5 line-clamp-2 text-sm leading-relaxed text-pretty text-muted-foreground md:text-[0.9375rem]">{product.tasting || product.summary}</p>
        {product.rating && <Stars lang={lang} average={product.rating.average} count={product.rating.count} className="mt-1.5" />}
        <div className="mt-auto pt-3">
          <SizeWords product={product} value={variantId} onChange={setVariantId} className="relative z-10" />
          <div className="mt-3 flex gap-2.5 max-md:flex-col md:items-center md:justify-between">
            <LivePrice toman={variant.price} className="heading text-lg md:text-xl" />
            <AddButton product={product} variantId={variant.id} label={t("افزودن", "Add")} icon={<Plus strokeWidth={2.25} />} size="default" className="relative z-10 px-4" />
          </div>
        </div>
      </div>

      {quick && (
        <Suspense>
          <QuickView product={product} open={quick} onOpenChange={setQuick} />
        </Suspense>
      )}
    </article>
  );
}
