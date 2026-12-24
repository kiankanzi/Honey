"use client";

import Link from "next/link";
import { Eye } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { CardProduct } from "@/lib/card";
import { money } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Grade } from "./colour-line";
import { Photo } from "./photo";
import { addToCart } from "./purchase";
import { QuickView } from "./quick-view";
import { Stars } from "./stars";
import { WishlistButton } from "./wishlist-button";

export function ProductCard({
  product,
  sizes = "(min-width: 1280px) 20rem, (min-width: 768px) 33vw, 50vw",
  headingLevel: Heading = "h3",
  priority,
}: {
  product: CardProduct;
  sizes?: string;
  headingLevel?: "h2" | "h3";
  priority?: boolean;
}) {
  const [quick, setQuick] = useState(false);
  const [first, second] = product.images;
  const size = product.variants.find((v) => v.stock > 0);

  return (
    <article className="group relative flex flex-col">
      <div className="relative aspect-4/5 overflow-hidden rounded-sm bg-ivory">
        <Photo
          src={first?.src ?? ""}
          alt={first?.alt ?? product.name}
          sizes={sizes}
          loading={priority ? "eager" : "lazy"}
          className={cn(!product.inStock && "opacity-60")}
        />
        {second && (
          <Photo
            src={second.src}
            alt=""
            sizes={sizes}
            className="hidden opacity-0 transition-opacity duration-300 ease-settle group-hover:opacity-100 [@media(hover:hover)]:block"
          />
        )}
        {!product.inStock ? (
          <p className="absolute start-3 top-3 rounded-sm bg-cream px-2 py-1 text-sm">Sold out</p>
        ) : (
          product.isSeasonal && <p className="absolute start-3 top-3 rounded-sm bg-cream px-2 py-1 text-sm">Seasonal</p>
        )}
        <WishlistButton
          productId={product.id}
          name={product.name}
          className="absolute end-1.5 top-1.5 z-10 bg-cream/85 text-charcoal hover:bg-cream"
        />
        <Button
          type="button"
          size="icon"
          variant="ghost"
          aria-label={`Quick view of ${product.name}`}
          onClick={() => setQuick(true)}
          className="absolute end-1.5 bottom-1.5 z-10 bg-cream/85 text-charcoal hover:bg-cream focus-visible:opacity-100 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:transition-opacity [@media(hover:hover)]:group-focus-within:opacity-100 [@media(hover:hover)]:group-hover:opacity-100"
        >
          <Eye strokeWidth={1.5} />
        </Button>
      </div>

      <div className="flex flex-1 flex-col pt-4">
        <Heading className="text-[1.1875rem] leading-snug md:text-d4">
          <Link href={`/shop/${product.slug}`} className="cover-link">
            {product.name}
          </Link>
        </Heading>
        <p className="mt-1 line-clamp-2 text-[0.9375rem] leading-normal text-muted-foreground max-sm:hidden">{product.summary}</p>
        {product.pfund != null && <Grade mm={product.pfund} className="mt-2 max-sm:text-[0.8125rem]" />}
        {product.rating && <Stars average={product.rating.average} count={product.rating.count} className="mt-2" />}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-x-3 gap-y-2.5 pt-4">
          <p className="tabular-nums">
            {product.variants.length > 1 && <span className="text-sm text-muted-foreground">From </span>}
            {money(product.fromCents)}
          </p>
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={!size}
            className="relative z-10 max-sm:h-10 max-sm:w-full"
            onClick={() => size && addToCart(product, size.id)}
            aria-label={size ? `Add to cart: ${product.name}, ${size.label}` : `Sold out: ${product.name}`}
          >
            {size ? "Add to cart" : "Sold out"}
          </Button>
        </div>
      </div>

      {quick && <QuickView product={product} open={quick} onOpenChange={setQuick} />}
    </article>
  );
}
