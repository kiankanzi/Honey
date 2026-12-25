"use client";

import { motion } from "motion/react";
import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import type { CardProduct } from "@/lib/card";
import { cutoutFor, roomFor, roomProps } from "@/lib/honey";
import { ColourLine } from "./colour-line";
import { Jar } from "./jar";
import { Link, useLang, useTwo } from "./lang";
import { settle } from "./motion";
import { Photo } from "./photo";
import { firstSize, Purchase } from "./purchase";

/** How big to draw a jar next to the others of its kind. Softened, so the small one isn't lost. */
export function jarScale(product: CardProduct, variantId: string) {
  const grams = product.variants.map((v) => v.grams ?? 0);
  const own = product.variants.find((v) => v.id === variantId)?.grams ?? 0;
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
  const lang = useLang();
  const t = useTwo();
  const [variantId, setVariantId] = useState(() => firstSize(product));
  const [qty, setQty] = useState(1);
  const image = product.images[0];
  const cutout = cutoutFor(product.slug);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92svh] w-[calc(100vw-2rem)] max-w-5xl gap-0 overflow-y-auto rounded-[2.5rem] bg-cream p-0 sm:max-w-5xl md:grid-cols-2">
        <div data-product className="contents">
          <div {...roomProps(roomFor(product))} className="room room-light relative m-3 aspect-4/3 overflow-hidden rounded-[2rem_2rem_50%_50%/2rem_2rem_18%_18%] md:aspect-auto md:min-h-[35rem]">
            {cutout ? (
              <motion.div
                className="absolute inset-x-0 bottom-[12%] mx-auto w-[44%] origin-bottom md:w-[70%]"
                initial={false}
                animate={{ scale: jarScale(product, variantId) }}
                transition={{ duration: 0.6, ease: settle }}
              >
                <Jar src={cutout} alt={image?.alt ?? product.name} sizes="(min-width: 768px) 20rem, 44vw" />
              </motion.div>
            ) : (
              <Photo src={image?.src ?? ""} alt={image?.alt ?? product.name} sizes="(min-width: 768px) 28rem, 100vw" />
            )}
          </div>
          <div className="flex flex-col p-6 md:p-9">
            <DialogTitle className="pe-8 text-d3">{product.name}</DialogTitle>
            <DialogDescription className="mt-2 text-base leading-relaxed text-muted-foreground">{product.summary}</DialogDescription>
            {product.pfund != null && <ColourLine lang={lang} mm={product.pfund} className="mt-6" />}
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
              {t("همهٔ جزئیات", "Full details")}
            </Link>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
