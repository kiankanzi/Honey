"use client";

import { Button } from "@/components/ui/button";
import type { CardProduct } from "@/lib/card";
import { money } from "@/lib/format";
import { addToCart } from "./add-button";

/** Adds the smallest available size of each product in one go. */
export function AddPair({ products }: { products: CardProduct[] }) {
  const picks = products.map((product) => ({ product, variant: product.variants.find((v) => v.stock > 0) }));
  const ready = picks.every((x) => x.variant);
  const total = picks.reduce((sum, x) => sum + (x.variant?.priceCents ?? 0), 0);
  return (
    <Button
      disabled={!ready}
      onClick={(e) => {
        const from = e.currentTarget.closest<HTMLElement>("[data-product]");
        picks.forEach(({ product, variant }) => addToCart(product, variant!.id, 1, from));
      }}
    >
      {ready ? `Add both, ${money(total)}` : "Sold out for now"}
    </Button>
  );
}
