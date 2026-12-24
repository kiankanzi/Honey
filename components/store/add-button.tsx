"use client";

import { Button } from "@/components/ui/button";
import type { CardProduct } from "@/lib/card";
import { addToCart } from "./purchase";

/** For products with one size, where there's nothing to choose first. */
export function AddButton({
  product,
  label = "Add to cart",
  size = "lg",
  className,
}: {
  product: CardProduct;
  label?: string;
  size?: "default" | "lg";
  className?: string;
}) {
  const variant = product.variants.find((v) => v.stock > 0);
  return (
    <Button size={size} className={className} disabled={!variant} onClick={() => variant && addToCart(product, variant.id)}>
      {variant ? label : "Sold out"}
    </Button>
  );
}
