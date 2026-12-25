"use client";

import { useId } from "react";
import type { CardProduct } from "@/lib/card";
import { perHundred } from "@/lib/format";
import { number } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { AddButton } from "./add-button";
import { useLang, useTwo } from "./lang";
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
  const t = useTwo();
  return (
    <Segment
      aria-label={t(`اندازهٔ ${product.name}`, `Size of ${product.name}`)}
      size={size}
      value={value}
      onChange={onChange}
      className={className}
      items={product.variants.map((v) => ({
        value: v.id,
        label: v.label,
        disabled: v.stock <= 0,
        name: v.stock <= 0 ? t(`${v.label}، تمام شده`, `${v.label}, sold out`) : v.label,
      }))}
    />
  );
}

/** The same choice set as a line of words, for places where a control would be too much. */
export function SizeWords({ product, value, onChange, className }: { product: CardProduct; value: string; onChange: (variantId: string) => void; className?: string }) {
  const t = useTwo();
  if (product.variants.length < 2) return <p className={cn("text-[0.9375rem] text-muted-foreground", className)}>{product.variants[0].label}</p>;
  return (
    <div role="group" aria-label={t(`اندازهٔ ${product.name}`, `Size of ${product.name}`)} className={cn("flex flex-wrap justify-center gap-x-1", className)}>
      {product.variants.map((v) => {
        const on = v.id === value;
        const gone = v.stock <= 0;
        return (
          <button
            key={v.id}
            type="button"
            aria-pressed={on}
            disabled={gone}
            aria-label={gone ? t(`${v.label}، تمام شده`, `${v.label}, sold out`) : undefined}
            onClick={() => onChange(v.id)}
            className={cn(
              "rounded-full px-2.5 py-1.5 text-[0.9375rem] leading-tight whitespace-nowrap transition-colors duration-300",
              on ? "bg-[color-mix(in_srgb,var(--foreground)_10%,transparent)] font-medium" : "text-muted-foreground hover:text-foreground",
              gone && "line-through opacity-60",
            )}
          >
            {v.label}
          </button>
        );
      })}
    </div>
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
  const lang = useLang();
  const t = useTwo();
  const variant = product.variants.find((v) => v.id === variantId) ?? product.variants[0];
  const soldOut = variant.stock <= 0;
  const per = perHundred(lang, variant.price, variant.grams);

  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-end justify-between gap-x-4">
        <p className="heading text-[2.25rem] leading-tight">
          <LivePrice toman={variant.price * qty} />
        </p>
        {per && <p className="pb-0.5 text-[0.9375rem] whitespace-nowrap text-muted-foreground tabular-nums">{per}</p>}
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
          <span className="text-muted-foreground">{t("اندازه:", "Size")}</span> {variant.label}
        </p>
      )}

      <div className="flex gap-2.5">
        {!soldOut && (
          <Quantity value={qty} max={Math.min(variant.stock, 20)} onChange={onQty} label={t(`تعداد ${product.name}`, `Quantity of ${product.name}`)} />
        )}
        <AddButton product={product} variantId={variant.id} qty={qty} className="min-w-0 flex-1 px-4" onAdded={onAdded} />
      </div>
      <div className="flex items-center justify-between gap-4">
        <p id={label} className="text-[0.9375rem] text-pretty text-muted-foreground" aria-live="polite">
          {soldOut
            ? t("بپسندیدش و بعداً سر بزنید. با هر برداشت دوباره پر می‌شود.", "Save it and check back. We restock as each batch is jarred.")
            : variant.stock <= 5
              ? t(`فقط ${number(lang, variant.stock)} عدد مانده`, `Only ${variant.stock} left`)
              : t("موجود و آمادهٔ بسته‌بندی", "In stock, ready to pack")}
        </p>
        <WishlistButton productId={product.id} name={product.name} withLabel />
      </div>
    </div>
  );
}
