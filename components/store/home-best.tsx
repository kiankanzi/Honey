"use client";

import { useState } from "react";
import type { FinderHoney } from "@/lib/finder";
import { cutoutFor, roomFor, roomProps } from "@/lib/honey";
import { cn } from "@/lib/utils";
import { AddButton } from "./add-button";
import { CheckLine } from "./check-line";
import { Folding } from "./folding";
import { Jar, ProductLink, Carried, useCarried } from "./jar";
import { useTwo } from "./lang";
import { LivePrice } from "./price";
import { firstSize, SizeWords } from "./purchase";
import { WishlistButton } from "./wishlist-button";

/** Three honeys side by side with what sets each apart. The one people take most is filled with honey. */
export function HomeBest({ honeys }: { honeys: FinderHoney[] }) {
  // The first of the three stands in the middle on a wide screen, and first on a phone.
  return (
    <ul className="grid gap-3 lg:grid-cols-3 lg:items-stretch lg:gap-5">
      {honeys.map((h, i) => (
        <li key={h.card.id} data-reveal style={{ "--i": i } as React.CSSProperties} className={cn("grid", ["lg:order-2", "lg:order-1", "lg:order-3"][i])}>
          <Best honey={h} first={i === 0} />
        </li>
      ))}
    </ul>
  );
}

function Best({ honey: { card, goodWith, texture, harvest }, first }: { honey: FinderHoney; first: boolean }) {
  const t = useTwo();
  const [size, setSize] = useState(() => firstSize(card));
  const [carried, carry] = useCarried();
  const variant = card.variants.find((v) => v.id === size) ?? card.variants[0];
  const cutout = cutoutFor(card.slug)!;
  return (
    <article data-product className={cn("panel relative flex flex-col p-4 md:p-5", first && "on-honey border-transparent! bg-(--background)! shadow-floating!")}>
      <Folding
        name={t(`بیشتر دربارهٔ ${card.name}`, `More about ${card.name}`)}
        open={first}
        className="flex-1"
        head={
          <div className="flex items-center gap-4 lg:block">
            <div {...roomProps(first ? { wall: "#ffd576", glow: "#fff3d6" } : roomFor(card))} className="room flex size-20 shrink-0 items-end justify-center overflow-hidden rounded-md pb-1.5 lg:aspect-[1.5] lg:size-auto lg:pb-4">
              <Carried slug={card.slug} active={carried}>
                <Jar src={cutout} alt={card.images[0]?.alt ?? card.name} sizes="(min-width: 1024px) 13rem, 3.5rem" className="w-14 lg:w-[42%]" />
              </Carried>
            </div>
            <div className="min-w-0 lg:mt-5">
              <h3 className="text-d4 lg:text-d3">
                <ProductLink slug={card.slug} onCarry={carry} className="relative z-1 underline-offset-[0.25em] hover:underline">
                  {card.name}
                </ProductLink>
              </h3>
              <p className="text-[0.9375rem] text-pretty text-muted-foreground max-lg:line-clamp-1">{card.tasting || card.summary}</p>
            </div>
          </div>
        }
      >
        <ul className="grid gap-2.5 pt-4">
          {harvest && <CheckLine>{t(`برداشت ${harvest.label}`, `Harvested in ${harvest.label.replace(/^(Early|Mid|Late)/, (x) => x.toLowerCase())}`)}</CheckLine>}
          {texture && <CheckLine>{texture}</CheckLine>}
          {goodWith && <CheckLine>{t(`همراه خوبِ ${goodWith}`, `Good with ${goodWith.toLowerCase()}`)}</CheckLine>}
        </ul>
        <div className="mt-auto pt-5">
          <SizeWords product={card} value={size} onChange={setSize} />
          <div className="mt-4 flex items-center justify-between gap-3 border-t pt-4">
            <LivePrice toman={variant.price} className="heading text-2xl" />
            <WishlistButton productId={card.id} name={card.name} />
          </div>
          <AddButton product={card} variantId={variant.id} variant={first ? "default" : "outline"} className="mt-3 mb-1 w-full" />
        </div>
      </Folding>
    </article>
  );
}
