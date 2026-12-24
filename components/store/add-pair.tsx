"use client";

import { Button } from "@/components/ui/button";
import type { CardProduct } from "@/lib/card";
import { money } from "@/lib/format";
import { addToCart } from "./purchase";

/** Adds the smallest available size of each product in one go. */
export function AddPair({ products }: { products: CardProduct[] }) {
  const picks = products.map((product) => ({ product, variant: product.variants.find((v) => v.stock > 0) }));
  const ready = picks.every((x) => x.variant);
  const total = picks.reduce((sum, x) => sum + (x.variant?.priceCents ?? 0), 0);
  return (
    <Button
      variant="outline"
      disabled={!ready}
      onClick={() => picks.forEach(({ product, variant }) => addToCart(product, variant!.id))}
    >
      {ready ? `Add both, ${money(total)}` : "Sold out for now"}
    </Button>
  );
}
