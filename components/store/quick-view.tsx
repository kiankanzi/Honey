"use client";

import Link from "next/link";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import type { CardProduct } from "@/lib/card";
import { ColourLine } from "./colour-line";
import { Photo } from "./photo";
import { Purchase } from "./purchase";

export function QuickView({
  product,
  open,
  onOpenChange,
}: {
  product: CardProduct;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const image = product.images[0];
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92svh] w-[calc(100vw-2rem)] max-w-4xl gap-0 overflow-y-auto p-0 sm:max-w-4xl md:grid-cols-2">
        <div className="relative aspect-4/3 bg-ivory md:aspect-auto md:min-h-[34rem]">
          <Photo src={image?.src ?? ""} alt={image?.alt ?? product.name} sizes="(min-width: 768px) 28rem, 100vw" />
        </div>
        <div className="flex flex-col p-6 md:p-9">
          <DialogTitle className="pe-8 text-d3">{product.name}</DialogTitle>
          <DialogDescription className="mt-2 text-base text-muted-foreground">{product.summary}</DialogDescription>
          {product.pfund != null && <ColourLine mm={product.pfund} className="mt-6" />}
          <div className="mt-6">
            <Purchase product={product} onAdded={() => onOpenChange(false)} />
          </div>
          <Link href={`/shop/${product.slug}`} className="textlink mt-6 self-start">
            Full details
          </Link>
        </div>
      </DialogContent>
    </Dialog>
  );
}
