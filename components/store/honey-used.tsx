"use client";

import type { CardProduct } from "@/lib/card";
import { cutoutFor, roomFor, roomProps } from "@/lib/honey";
import { cn } from "@/lib/utils";
import { AddButton } from "./add-button";
import { Jar } from "./jar";
import { Link, useTwo } from "./lang";
import { Photo } from "./photo";

/** The honey a recipe calls for, ready to add. */
export function HoneyUsed({ product, className }: { product: CardProduct; className?: string }) {
  const t = useTwo();
  const cutout = cutoutFor(product.slug);
  const size = product.variants.find((v) => v.stock > 0);
  return (
    <div data-product className={cn("flex flex-wrap items-center gap-3.5 rounded-xl bg-muted p-2.5", className)}>
      <span {...roomProps(roomFor(product))} className="room relative flex size-18 shrink-0 items-end justify-center overflow-hidden rounded-md pb-1.5">
        {cutout ? <Jar src={cutout} sizes="3.5rem" className="w-12" /> : <Photo src={product.images[0]?.src ?? ""} alt="" sizes="80px" />}
      </span>
      <p className="min-w-0 flex-1 leading-snug">
        <span className="block text-sm text-muted-foreground">{t("با این عسل", "Made with")}</span>
        <Link href={`/shop/${product.slug}`} className="font-bold underline-offset-4 hover:underline">
          {product.name}
        </Link>
        {size && <span className="block text-sm text-muted-foreground">{size.label}</span>}
      </p>
      <AddButton product={product} variantId={size?.id} compact size="default" className="px-4 max-[24rem]:w-full" />
    </div>
  );
}
