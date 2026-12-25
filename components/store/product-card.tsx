"use client";

import { Eye } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { CardProduct } from "@/lib/card";
import { cutoutFor, roomFor, roomProps } from "@/lib/honey";
import { cn } from "@/lib/utils";
import { AddButton } from "./add-button";
import { Carried, Jar, ProductLink, useCarried } from "./jar";
import { Photo } from "./photo";
import { LivePrice } from "./price";
import { firstSize, Sizes } from "./purchase";
import { QuickView } from "./quick-view";
import { Stars } from "./stars";
import { WishlistButton } from "./wishlist-button";

/**
 * The jar stands in its own light. On hover you see where the honey comes from, behind it.
 * The size can be chosen here, so most people never need to open the product to buy it.
 */
export function ProductCard({
  product,
  sizes = "(min-width: 1280px) 20rem, (min-width: 768px) 33vw, 50vw",
  headingLevel: Heading = "h3",
  priority,
  wide,
  className,
}: {
  product: CardProduct;
  sizes?: string;
  headingLevel?: "h2" | "h3";
  priority?: boolean;
  /** Picture and text side by side, for the one card in a grid that takes two places. */
  wide?: boolean;
  className?: string;
}) {
  const [quick, setQuick] = useState(false);
  const [variantId, setVariantId] = useState(() => firstSize(product));
  const [carried, carry] = useCarried();
  const [first, second] = product.images;
  const cutout = cutoutFor(product.slug);
  const variant = product.variants.find((v) => v.id === variantId) ?? product.variants[0];
  const tag = !product.inStock ? "Sold out" : product.isSeasonal ? "Seasonal" : null;
  const notes = product.tasting ?? product.summary;

  return (
    <article data-product className={cn("group relative flex flex-col", wide && "sm:grid sm:grid-cols-2 sm:gap-6", className)}>
      <div
        {...(cutout && roomProps(roomFor(product)))}
        className={cn(cutout ? "room room-light" : "bg-ivory", "jar-shape relative aspect-4/5 overflow-hidden", wide && "max-sm:aspect-4/3 sm:aspect-auto sm:min-h-full")}
      >
        {second && (
          <Photo
            src={second.src}
            alt=""
            sizes={sizes}
            className={cn(
              "z-1 hidden opacity-0 transition-opacity duration-500 ease-settle group-hover:opacity-100 [@media(hover:hover)]:block",
            )}
          />
        )}
        {cutout ? (
          <Carried slug={product.slug} active={carried}>
            <Jar
              src={cutout}
              alt={first?.alt ?? product.name}
              sizes={sizes}
              eager={priority}
              className={cn(
                "absolute! inset-x-0 bottom-[11%] z-2 mx-auto w-[64%] transition-transform duration-500 ease-settle group-hover:-translate-y-1.5",
                wide && "max-sm:w-[42%] sm:w-[72%]",
                !product.inStock && "opacity-60",
              )}
            />
          </Carried>
        ) : (
          <Carried slug={product.slug} active={carried}>
            <Photo
              src={first?.src ?? ""}
              alt={first?.alt ?? product.name}
              sizes={sizes}
              loading={priority ? "eager" : "lazy"}
              className={cn(!product.inStock && "opacity-60")}
            />
          </Carried>
        )}
        {tag && <p className={cn("absolute start-3 top-3 z-3 rounded-full px-3 py-1 text-sm text-charcoal", product.inStock ? "bg-gold" : "bg-cream")}>{tag}</p>}
        <WishlistButton
          productId={product.id}
          name={product.name}
          className="absolute end-2 top-2 z-10 rounded-full bg-cream/90 text-charcoal hover:bg-cream hover:text-charcoal"
        />
        <Button
          type="button"
          size="icon"
          variant="ghost"
          aria-label={`Quick view of ${product.name}`}
          onClick={() => setQuick(true)}
          className="absolute end-2 top-15 z-10 rounded-full bg-cream/90 text-charcoal hover:bg-cream hover:text-charcoal focus-visible:opacity-100 max-md:hidden [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:transition-opacity [@media(hover:hover)]:group-focus-within:opacity-100 [@media(hover:hover)]:group-hover:opacity-100"
        >
          <Eye strokeWidth={1.5} />
        </Button>
      </div>

      <div className={cn("flex flex-1 flex-col pt-4", wide && "sm:justify-center sm:py-4")}>
        <Heading className={cn("text-[1.1875rem] leading-snug md:text-d4", wide && "sm:text-d3")}>
          <ProductLink slug={product.slug} onCarry={carry} className="cover-link">
            {product.name}
          </ProductLink>
        </Heading>
        <p className={cn("mt-1 line-clamp-2 text-[0.9375rem] leading-snug text-muted-foreground", wide && "sm:mt-3 sm:line-clamp-none sm:text-base sm:leading-relaxed")}>
          {wide ? product.summary : notes}
        </p>
        {product.rating && <Stars average={product.rating.average} count={product.rating.count} className="mt-2" />}
        <div className={cn("mt-auto pt-3.5", wide && "sm:mt-0 sm:pt-6")}>
          {product.variants.length > 1 ? (
            <Sizes product={product} value={variantId} onChange={setVariantId} className="relative z-10" />
          ) : (
            <p className="flex h-10 items-center text-sm text-muted-foreground">{variant.label}</p>
          )}
          <div className="mt-3 flex items-center justify-between gap-3">
            <LivePrice cents={variant.priceCents} className="text-lg" />
            <AddButton
              product={product}
              variantId={variant.id}
              compact
              size="default"
              className="relative z-10 min-w-22 px-3.5 max-sm:min-w-20"
            />
          </div>
        </div>
      </div>

      {quick && <QuickView product={product} open={quick} onOpenChange={setQuick} />}
    </article>
  );
}
