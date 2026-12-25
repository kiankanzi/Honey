"use client";

import { Check, Plus } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import type { CardProduct } from "@/lib/card";
import { cart, lastAdded } from "@/lib/cart";
import { MAX_PER_LINE } from "@/lib/site";
import { cn } from "@/lib/utils";
import { flyToCart } from "./fly";
import { LivePrice } from "./price";

/** Puts a product in the cart and says so. Returns how many went in. */
export function addToCart(product: CardProduct, variantId: string, qty = 1, from?: HTMLElement | null) {
  const variant = product.variants.find((v) => v.id === variantId);
  if (!variant) return 0;
  const line = {
    variantId,
    slug: product.slug,
    name: product.name,
    label: variant.label,
    priceCents: variant.priceCents,
    image: product.images[0]?.src ?? "",
  };
  const added = cart.add({ ...line, stock: variant.stock }, qty);
  const reason = variant.stock <= MAX_PER_LINE ? `we have ${variant.stock} in stock` : `an order can hold ${MAX_PER_LINE} of one size`;
  if (added === 0) {
    toast.error(`Your cart is full of this one: ${reason}.`);
    return 0;
  }
  if (added < qty) toast(`We added ${added}, because ${reason}.`);
  flyToCart(from, line.image);
  lastAdded.set({ line: { ...line, qty: added }, at: Date.now() });
  return added;
}

/**
 * Every "Add to cart" on the site. It says "Added" for a moment, then goes back to work.
 * The picture that flies to the cart comes from the nearest element marked data-product.
 */
export function AddButton({
  product,
  variantId,
  qty = 1,
  label = "Add to cart",
  price,
  compact,
  size = "lg",
  variant: look = "default",
  className,
  onAdded,
}: {
  product: CardProduct;
  /** Without one, the smallest size in stock. */
  variantId?: string;
  qty?: number;
  label?: string;
  /** Shows the amount inside the button. */
  price?: boolean;
  /** Just "Add", with a plus. */
  compact?: boolean;
  size?: "default" | "lg" | "sm";
  variant?: "default" | "outline";
  className?: string;
  onAdded?: () => void;
}) {
  const [done, setDone] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const variant = variantId ? product.variants.find((v) => v.id === variantId) : product.variants.find((v) => v.stock > 0);
  const ready = !!variant && variant.stock > 0;

  return (
    <Button
      type="button"
      size={size}
      variant={look}
      disabled={!ready}
      aria-label={ready ? `Add to cart: ${product.name}, ${variant.label}` : `Sold out: ${product.name}`}
      className={cn("relative overflow-hidden", className)}
      onClick={(e) => {
        if (!ready || !addToCart(product, variant.id, qty, e.currentTarget.closest<HTMLElement>("[data-product]"))) return;
        setDone(true);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setDone(false), 1600);
        onAdded?.();
      }}
    >
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={done ? "done" : "add"}
          initial={{ y: 14, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -14, opacity: 0 }}
          transition={{ duration: 0.2 }}
          className={cn("flex items-center gap-2", price && !done && "w-full justify-between")}
        >
          {done ? (
            <>
              <Check className="size-4.5" strokeWidth={2} /> Added
            </>
          ) : !ready ? (
            "Sold out"
          ) : (
            <>
              {compact && <Plus className="size-4.5" strokeWidth={1.75} />}
              {compact ? "Add" : label}
              {price && <LivePrice cents={variant.priceCents * qty} />}
            </>
          )}
        </motion.span>
      </AnimatePresence>
    </Button>
  );
}
