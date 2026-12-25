"use client";

import { Check, Plus } from "lucide-react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import type { CardProduct } from "@/lib/card";
import { cart, lastAdded } from "@/lib/cart";
import { MAX_PER_LINE } from "@/lib/site";
import { number, two, type Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { toast } from "@/lib/toast";
import { flyToCart } from "./fly";
import { useLang, useTwo } from "./lang";
import { settle } from "./motion";
import { LivePrice } from "./price";

/** Puts a product in the cart and says so. Returns how many went in. */
export function addToCart(lang: Lang, product: CardProduct, variantId: string, qty = 1, from?: HTMLElement | null) {
  const t = two(lang);
  const variant = product.variants.find((v) => v.id === variantId);
  if (!variant) return 0;
  const line = {
    variantId,
    slug: product.slug,
    name: product.names,
    label: variant.labels,
    price: variant.price,
    image: product.images[0]?.src ?? "",
  };
  const added = cart.add({ ...line, stock: variant.stock }, qty);
  const few = variant.stock <= MAX_PER_LINE;
  const most = number(lang, few ? variant.stock : MAX_PER_LINE);
  const reason = few
    ? t(`فقط ${most} عدد در انبار داریم`, `we have ${most} in stock`)
    : t(`در هر سفارش بیشتر از ${most} عدد از یک اندازه جا نمی‌شود`, `an order can hold ${most} of one size`);
  if (added === 0) {
    toast.error(t(`بیشتر از این به سبد اضافه نمی‌شود. ${reason}.`, `Your cart is full of this one: ${reason}.`));
    return 0;
  }
  if (added < qty) toast(t(`${number(lang, added)} عدد اضافه شد. ${reason}.`, `We added ${added}, because ${reason}.`));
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
  label,
  price,
  compact,
  icon,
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
  /** Stands in front of the words. */
  icon?: React.ReactNode;
  size?: "default" | "lg" | "sm";
  variant?: "default" | "outline" | "secondary";
  className?: string;
  onAdded?: () => void;
}) {
  const lang = useLang();
  const t = useTwo();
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
      aria-label={ready ? t(`افزودن به سبد: ${product.name}، ${variant.label}`, `Add to cart: ${product.name}, ${variant.label}`) : t(`تمام شده: ${product.name}`, `Sold out: ${product.name}`)}
      className={cn("relative overflow-hidden", className)}
      onClick={(e) => {
        if (!ready || !addToCart(lang, product, variant.id, qty, e.currentTarget.closest<HTMLElement>("[data-product]"))) return;
        setDone(true);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setDone(false), 1600);
        onAdded?.();
      }}
    >
      <AnimatePresence initial={false} mode="popLayout">
        <m.span
          key={done ? "done" : "add"}
          initial={{ y: 14, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -14, opacity: 0 }}
          transition={{ duration: 0.25, ease: settle }}
          className={cn("flex items-center gap-2", price && !done && "w-full justify-between")}
        >
          {done ? (
            <>
              <Check className="size-4.5" strokeWidth={2} /> {t("در سبد است", "Added")}
            </>
          ) : !ready ? (
            t("تمام شده", "Sold out")
          ) : (
            <>
              {compact ? <Plus className="size-4.5" strokeWidth={2.25} /> : icon}
              {compact ? t("افزودن", "Add") : (label ?? t("افزودن به سبد", "Add to cart"))}
              {price && <LivePrice toman={variant.price * qty} />}
            </>
          )}
        </m.span>
      </AnimatePresence>
    </Button>
  );
}
