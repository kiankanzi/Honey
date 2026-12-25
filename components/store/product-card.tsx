"use client";

import { Eye } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { CardProduct } from "@/lib/card";
import { cutoutFor, roomFor, roomProps } from "@/lib/honey";
import { cn } from "@/lib/utils";
import { AddButton } from "./add-button";
import { Carried, Jar, ProductLink, useCarried } from "./jar";
import { useLang, useTwo } from "./lang";
import { Photo } from "./photo";
import { LivePrice } from "./price";
import { firstSize, SizeWords } from "./purchase";
import { QuickView } from "./quick-view";
import { Stars } from "./stars";
import { WishlistButton } from "./wishlist-button";

/** Every card rests on a slightly different stone, and none of them has a straight side. */
const stones = ["pebble", "pebble-2", "pebble-3", "pebble-4"];

/**
 * The jar stands in front of a stone in its own colour. On hover the stone turns a little and shows
 * where the honey comes from. The size can be chosen here, so the product needn't be opened to buy it.
 */
export function ProductCard({
  product,
  at = 0,
  sizes = "(min-width: 1280px) 20rem, (min-width: 768px) 33vw, 50vw",
  headingLevel: Heading = "h3",
  priority,
  className,
}: {
  product: CardProduct;
  /** Its place in the list, which decides the stone. */
  at?: number;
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
  const stone = stones[at % stones.length];

  return (
    <article data-product className={cn("group relative flex flex-col", className)}>
      <div className="relative aspect-square">
        <div
          {...roomProps(roomFor(product))}
          className={cn(
            "room room-light absolute inset-x-[3%] top-[9%] bottom-0 overflow-hidden transition-[border-radius] duration-1000 ease-settle",
            stone,
            stone === "pebble" || stone === "pebble-3" ? "group-hover:pebble-2" : "group-hover:pebble",
          )}
        >
          {!cutout && (
            <Carried slug={product.slug} active={carried}>
              <Photo src={first?.src ?? ""} alt={first?.alt ?? product.name} sizes={sizes} loading={priority ? "eager" : "lazy"} className={cn(!product.inStock && "opacity-60")} />
            </Carried>
          )}
          {second && <Photo src={second.src} alt="" sizes={sizes} className="hidden scale-105 opacity-0 transition-[opacity,scale] duration-900 ease-settle group-hover:scale-100 group-hover:opacity-100 [@media(hover:hover)]:block" />}
        </div>
        {cutout && (
          <Carried slug={product.slug} active={carried}>
            <Jar
              src={cutout}
              alt={first?.alt ?? product.name}
              sizes={sizes}
              eager={priority}
              className={cn("absolute! inset-x-0 bottom-[8%] z-2 mx-auto w-[63%] transition-transform duration-900 ease-settle group-hover:-translate-y-[3%]", !product.inStock && "opacity-60")}
            />
          </Carried>
        )}
        {tag && <p className={cn("absolute start-[4%] top-[6%] z-3 rounded-full px-3.5 py-1 text-sm text-bark", product.inStock ? "bg-honey" : "bg-milk")}>{tag}</p>}
        <WishlistButton productId={product.id} name={product.name} className="absolute end-[3%] top-[6%] z-10 bg-milk text-bark hover:bg-wax hover:text-bark" />
        <Button
          type="button"
          size="icon"
          variant="ghost"
          aria-label={t(`نگاه سریع به ${product.name}`, `Quick view of ${product.name}`)}
          onClick={() => setQuick(true)}
          className="absolute end-[3%] top-[calc(6%+3.25rem)] z-10 bg-milk text-bark transition-[opacity,background-color] hover:bg-wax hover:text-bark focus-visible:opacity-100 max-md:hidden [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-focus-within:opacity-100 [@media(hover:hover)]:group-hover:opacity-100"
        >
          <Eye strokeWidth={1.5} />
        </Button>
      </div>

      <div className="flex flex-1 flex-col items-center px-1 pt-5 text-center">
        <Heading className="text-d4">
          <ProductLink slug={product.slug} onCarry={carry} className="cover-link">
            {product.name}
          </ProductLink>
        </Heading>
        <p className="mt-1 line-clamp-2 max-w-[30ch] text-[0.9375rem] leading-relaxed text-pretty text-muted-foreground">{product.tasting || product.summary}</p>
        {product.rating && <Stars lang={lang} average={product.rating.average} count={product.rating.count} className="mt-2" />}
        <SizeWords product={product} value={variantId} onChange={setVariantId} className="relative z-10 mt-2.5" />
        <div className="mt-auto flex flex-wrap items-center justify-center gap-x-4 gap-y-2.5 pt-3.5">
          <LivePrice toman={variant.price} className="text-lg font-medium" />
          <AddButton product={product} variantId={variant.id} compact size="default" className="relative z-10 px-4.5" />
        </div>
      </div>

      {quick && <QuickView product={product} open={quick} onOpenChange={setQuick} />}
    </article>
  );
}
