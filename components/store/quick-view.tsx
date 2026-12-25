"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import type { CardProduct } from "@/lib/card";
import { gramsIn } from "@/lib/format";
import { cutoutFor, roomFor, roomProps } from "@/lib/honey";
import { ColourLine } from "./colour-line";
import { Jar } from "./jar";
import { Photo } from "./photo";
import { firstSize, Purchase } from "./purchase";

/** How big to draw a jar next to the others of its kind. Softened, so the small one isn't lost. */
export function jarScale(product: CardProduct, variantId: string) {
  const grams = product.variants.map((v) => gramsIn(v.label) ?? 0);
  const own = gramsIn(product.variants.find((v) => v.id === variantId)?.label ?? "") ?? 0;
  const most = Math.max(...grams);
  return own && most ? (own / most) ** 0.2 : 1;
}

export function QuickView({
  product,
  open,
  onOpenChange,
}: {
  product: CardProduct;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [variantId, setVariantId] = useState(() => firstSize(product));
  const [qty, setQty] = useState(1);
  const image = product.images[0];
  const cutout = cutoutFor(product.slug);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92svh] w-[calc(100vw-2rem)] max-w-4xl gap-0 overflow-y-auto rounded-2xl p-0 sm:max-w-4xl md:grid-cols-2">
        <div data-product className="contents">
          <div {...roomProps(roomFor(product))} className="room room-light relative aspect-4/3 overflow-hidden md:aspect-auto md:min-h-[35rem]">
            {cutout ? (
              <motion.div
                className="absolute inset-x-0 bottom-[12%] mx-auto w-[44%] origin-bottom md:w-[70%]"
                initial={false}
                animate={{ scale: jarScale(product, variantId) }}
                transition={{ type: "spring", duration: 0.55, bounce: 0.12 }}
              >
                <Jar src={cutout} alt={image?.alt ?? product.name} sizes="(min-width: 768px) 20rem, 44vw" />
              </motion.div>
            ) : (
              <Photo src={image?.src ?? ""} alt={image?.alt ?? product.name} sizes="(min-width: 768px) 28rem, 100vw" />
            )}
          </div>
          <div className="flex flex-col p-6 md:p-8">
            <DialogTitle className="pe-8 text-d3">{product.name}</DialogTitle>
            <DialogDescription className="mt-2 text-base text-muted-foreground">{product.summary}</DialogDescription>
            {product.pfund != null && <ColourLine mm={product.pfund} className="mt-6" />}
            <div className="mt-6">
              <Purchase
                product={product}
                variantId={variantId}
                onVariant={setVariantId}
                qty={qty}
                onQty={setQty}
                onAdded={() => onOpenChange(false)}
              />
            </div>
            <Link href={`/shop/${product.slug}`} className="textlink mt-4 self-start py-1">
              Full details
            </Link>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
