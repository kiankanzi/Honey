"use client";

import { useId } from "react";
import type { CardProduct } from "@/lib/card";
import { perHundred } from "@/lib/format";
import { AddButton } from "./add-button";
import { LivePrice } from "./price";
import { Quantity } from "./quantity";
import { Segment } from "./segment";
import { WishlistButton } from "./wishlist-button";

export const firstSize = (product: CardProduct) => (product.variants.find((v) => v.stock > 0) ?? product.variants[0]).id;

/** Jar sizes as one control. Sizes we've run out of are struck through. */
export function Sizes({
  product,
  value,
  onChange,
  size = "sm",
  className,
}: {
  product: CardProduct;
  value: string;
  onChange: (variantId: string) => void;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  return (
    <Segment
      aria-label={`Size of ${product.name}`}
      size={size}
      value={value}
      onChange={onChange}
      className={className}
      items={product.variants.map((v) => ({
        value: v.id,
        label: v.label,
        disabled: v.stock <= 0,
        name: v.stock <= 0 ? `${v.label}, sold out` : v.label,
      }))}
    />
  );
}

/** Size, quantity and the two actions. The page or dialog around it holds the choice, so the jar can follow it. */
export function Purchase({
  product,
  variantId,
  onVariant,
  qty,
  onQty,
  onAdded,
}: {
  product: CardProduct;
  variantId: string;
  onVariant: (id: string) => void;
  qty: number;
  onQty: (n: number) => void;
  onAdded?: () => void;
}) {
  const label = useId();
  const variant = product.variants.find((v) => v.id === variantId) ?? product.variants[0];
  const soldOut = variant.stock <= 0;
  const per = perHundred(variant.priceCents, variant.label);

  return (
    <div className="grid gap-5">
      <div className="flex items-end justify-between gap-4">
        <p className="font-heading text-[2.5rem] leading-none">
          <LivePrice cents={variant.priceCents * qty} />
        </p>
        {per && <p className="pb-0.5 text-[0.9375rem] text-muted-foreground tabular-nums">{per}</p>}
      </div>

      {product.variants.length > 1 ? (
        <Sizes
          product={product}
          value={variantId}
          onChange={(v) => {
            onVariant(v);
            onQty(1);
          }}
          size="lg"
          className="justify-self-start"
        />
      ) : (
        <p className="text-base">
          <span className="text-muted-foreground">Size</span> {variant.label}
        </p>
      )}

      <div className="flex gap-2.5">
        {!soldOut && (
          <Quantity value={qty} max={Math.min(variant.stock, 20)} onChange={onQty} label={`Quantity of ${product.name}`} />
        )}
        <AddButton product={product} variantId={variant.id} qty={qty} className="min-w-0 flex-1 px-4" onAdded={onAdded} />
      </div>
      <div className="flex items-center justify-between gap-4 border-t pt-3">
        <p id={label} className="text-[0.9375rem] text-pretty text-muted-foreground" aria-live="polite">
          {soldOut
            ? "Save it and check back. We restock as each batch is jarred."
            : variant.stock <= 5
              ? `Only ${variant.stock} left`
              : "In stock, ready to pack"}
        </p>
        <WishlistButton productId={product.id} name={product.name} withLabel />
      </div>
    </div>
  );
}
