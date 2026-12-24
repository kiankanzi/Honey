"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import type { CardProduct } from "@/lib/card";
import { cart, cartPanel } from "@/lib/cart";
import { money } from "@/lib/format";
import { MAX_PER_LINE } from "@/lib/site";
import { cn } from "@/lib/utils";
import { LivePrice } from "./price";
import { Quantity } from "./quantity";
import { WishlistButton } from "./wishlist-button";

export function addToCart(product: CardProduct, variantId: string, qty = 1) {
  const variant = product.variants.find((v) => v.id === variantId);
  if (!variant) return;
  const added = cart.add(
    {
      variantId,
      slug: product.slug,
      name: product.name,
      label: variant.label,
      priceCents: variant.priceCents,
      image: product.images[0]?.src ?? "",
      stock: variant.stock,
    },
    qty,
  );
  const reason = variant.stock <= MAX_PER_LINE ? `we have ${variant.stock} in stock` : `an order can hold ${MAX_PER_LINE} of one size`;
  if (added === 0) toast.error(`Your cart is full of this one: ${reason}.`);
  else {
    if (added < qty) toast(`We added ${added}, because ${reason}.`);
    cartPanel.set(true);
  }
}

/** Size, quantity and the two actions. Used on the product page and in quick view. */
export function Purchase({ product, onAdded }: { product: CardProduct; onAdded?: () => void }) {
  const [variantId, setVariantId] = useState(
    () => (product.variants.find((v) => v.stock > 0) ?? product.variants[0]).id,
  );
  const [qty, setQty] = useState(1);
  const variant = product.variants.find((v) => v.id === variantId) ?? product.variants[0];
  const soldOut = variant.stock <= 0;

  return (
    <div className="grid gap-6">
      <p className="text-[1.75rem] leading-none">
        <LivePrice cents={variant.priceCents * qty} />
        {qty > 1 && (
          <span className="ms-3 text-base text-muted-foreground">{money(variant.priceCents)} each</span>
        )}
      </p>

      {product.variants.length > 1 ? (
        <fieldset>
          <legend className="mb-2.5 text-[0.9375rem] font-medium">Size</legend>
          <RadioGroup
            value={variantId}
            onValueChange={(v) => {
              setVariantId(v);
              setQty(1);
            }}
            className="grid-cols-[repeat(auto-fit,minmax(6.5rem,1fr))] gap-2.5"
          >
            {product.variants.map((v) => (
              <label
                key={v.id}
                className={cn(
                  "relative flex cursor-pointer flex-col rounded-md border border-input px-3.5 py-2.5 transition-colors hover:bg-muted",
                  "has-data-checked:border-primary has-data-checked:bg-muted has-data-checked:shadow-[inset_0_0_0_1px_var(--primary)]",
                  "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring",
                )}
              >
                <RadioGroupItem value={v.id} className="absolute size-px opacity-0" />
                <span className="font-medium">{v.label}</span>
                <span className="text-sm text-muted-foreground">
                  {v.stock > 0 ? money(v.priceCents) : "Sold out"}
                </span>
              </label>
            ))}
          </RadioGroup>
        </fieldset>
      ) : (
        <p className="text-[0.9375rem]">
          <span className="font-medium">Size</span> <span className="text-muted-foreground">{variant.label}</span>
        </p>
      )}

      <div className="flex flex-wrap gap-2.5">
        {!soldOut && (
          <Quantity value={qty} max={Math.min(variant.stock, 20)} onChange={setQty} label={`Quantity of ${product.name}`} />
        )}
        <Button
          size="lg"
          className="min-w-44 grow-[999]"
          disabled={soldOut}
          onClick={() => {
            addToCart(product, variant.id, qty);
            onAdded?.();
          }}
        >
          {soldOut ? "Sold out" : "Add to cart"}
        </Button>
        <WishlistButton productId={product.id} name={product.name} withLabel className="grow" />
      </div>

      <p className="text-[0.9375rem] text-muted-foreground" aria-live="polite">
        {soldOut
          ? "Save it to your wishlist and check back. We restock as each batch is jarred."
          : variant.stock <= 5
            ? `Only ${variant.stock} left`
            : "In stock"}
      </p>
    </div>
  );
}
