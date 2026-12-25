"use client";

import * as m from "motion/react-m";
import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import type { CardProduct } from "@/lib/card";
import { cutoutFor, roomFor, roomProps } from "@/lib/honey";
import { ColourLine } from "./colour-line";
import { Jar } from "./jar";
import { Link, useLang, useTwo } from "./lang";
import { settle } from "./motion";
import { Photo } from "./photo";
import { firstSize, jarScale, Purchase } from "./purchase";

/** A product without leaving the list. */
export default function QuickView({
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
      <DialogContent className="max-h-[92svh] w-[calc(100vw-2rem)] max-w-4xl gap-0 overflow-y-auto bg-card p-0 sm:max-w-4xl md:grid-cols-2">
        <div data-product className="contents">
          <div {...roomProps(roomFor(product))} className="room relative m-2.5 aspect-4/3 overflow-hidden rounded-lg md:aspect-auto md:min-h-[32rem]">
            {cutout ? (
              <m.div
                className="absolute inset-x-0 bottom-[12%] mx-auto w-[44%] origin-bottom md:w-[62%]"
                initial={false}
                animate={{ scale: jarScale(product, variantId) }}
                transition={{ duration: 0.6, ease: settle }}
              >
                <Jar src={cutout} alt={image?.alt ?? product.name} sizes="(min-width: 768px) 20rem, 44vw" />
              </m.div>
            ) : (
              <Photo src={image?.src ?? ""} alt={image?.alt ?? product.name} sizes="(min-width: 768px) 28rem, 100vw" />
            )}
          </div>
          <div className="flex flex-col px-5 pt-4 pb-6 md:p-7">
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
            <Link href={`/shop/${product.slug}`} onClick={() => onOpenChange(false)} className="textlink mt-4 self-start py-1">
              {t("همهٔ جزئیات", "Full details")}
            </Link>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
