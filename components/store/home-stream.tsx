"use client";

import { useState } from "react";
import type { CardProduct } from "@/lib/card";
import { cutoutFor, roomFor, roomProps } from "@/lib/honey";
import { cn } from "@/lib/utils";
import { AddButton } from "./add-button";
import { HoneyLine } from "./honey-line";
import { Carried, Jar, ProductLink, useCarried } from "./jar";
import { Link, useLang, useTwo } from "./lang";
import { Photo } from "./photo";
import { LivePrice } from "./price";
import { firstSize, SizeWords } from "./purchase";
import { WishlistButton } from "./wishlist-button";

/** How each stop is laid out. The honey swings from one side to the other, so no two are alike. */
const stops = [
  { place: "lg:me-auto lg:ms-[2%]", picture: "lg:order-2", photo: "pebble inset-x-0 top-[6%] bottom-0", jar: "start-[24%] w-[46%]", turn: "lg:mt-0", text: "lg:ps-6" },
  { place: "lg:ms-auto lg:me-[1%]", picture: "", photo: "pebble-4 inset-x-[2%] top-0 bottom-[4%]", jar: "start-[31%] w-[44%]", turn: "lg:-mt-20", text: "lg:pe-6" },
  { place: "lg:me-auto lg:ms-[9%]", picture: "lg:order-2", photo: "pebble-2 inset-x-0 top-[2%] bottom-[2%]", jar: "start-[26%] w-[45%]", turn: "lg:-mt-14", text: "lg:ps-6" },
];

/** The honeys people buy most, met one after another along the honey that runs out of the hero. */
export function HomeStream({ products, total }: { products: CardProduct[]; total: number }) {
  const lang = useLang();
  const t = useTwo();
  return (
    <HoneyLine start={lang === "fa" ? 36 : 64} className="pb-[clamp(5rem,11vw,11rem)]">
      <div className="shell relative z-2 pt-[clamp(6.5rem,15vw,15rem)]">
        <div className="max-lg:max-w-[58%] lg:max-w-[34rem]" data-reveal>
          <h2 id="best" className="text-d2">
            {t("پرفروش‌ترین عسل‌ها", "Best sellers")}
          </h2>
          <p className="mt-3 text-lg text-pretty text-muted-foreground">
            {t("هرکدام را کنار جایی بگذارید که زنبورهایش می‌چرند، تفاوت طعم معلوم می‌شود.", "Put each one next to the place its bees feed, and the difference in taste makes sense.")}
          </p>
        </div>
      </div>
      <ol className="shell mt-10 grid gap-y-10 md:gap-y-20 lg:mt-4 lg:gap-y-0">
        {products.slice(0, 3).map((p, i) => (
          <Stop key={p.id} product={p} look={stops[i]} />
        ))}
      </ol>
      <p className="shell relative z-2 mt-14 lg:mt-10">
        <Link href="/shop" className="textlink py-2 text-lg font-medium">
          {t(`دیدن هر ${total.toLocaleString("fa-IR")} محصول`, `See all ${total} products`)}
        </Link>
      </p>
      <span aria-hidden data-bend className="absolute bottom-0 left-1/2 size-0 border border-transparent" />
    </HoneyLine>
  );
}

function Stop({ product, look }: { product: CardProduct; look: (typeof stops)[number] }) {
  const t = useTwo();
  const [variantId, setVariantId] = useState(() => firstSize(product));
  const [carried, carry] = useCarried();
  const variant = product.variants.find((v) => v.id === variantId) ?? product.variants[0];
  const [first, place] = product.images;
  const cutout = cutoutFor(product.slug);
  const photo = cutout ? (place ?? first) : first;

  return (
    <li className={cn("w-full lg:w-[84%]", look.place, look.turn)}>
      <article data-product className={cn("group grid items-center gap-y-6 lg:gap-x-10", look.picture ? "lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]" : "lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]")}>
        <div className={cn("relative aspect-[1.12]", look.picture)}>
          <div {...roomProps(roomFor(product))} data-reveal="fill" className={cn("room absolute overflow-hidden", look.photo)}>
            {photo && <Photo src={photo.src} alt={cutout ? "" : photo.alt} sizes="(min-width: 1024px) 44rem, 100vw" className="drift" />}
          </div>
          <span aria-hidden data-bend className={cn("absolute top-[52%] h-px", look.jar)} />
          {cutout && (
            <div className={cn("absolute bottom-[3%] z-2", look.jar)}>
              <Carried slug={product.slug} active={carried}>
                <Jar src={cutout} alt={first?.alt ?? product.name} sizes="(min-width: 1024px) 21rem, 46vw" className="transition-transform duration-900 ease-settle group-hover:-translate-y-2" />
              </Carried>
            </div>
          )}
        </div>
        <div className={cn("relative z-2 max-lg:pe-14", look.text)}>
          {/* On a phone the honey keeps to the edge while it passes the words. */}
          <span aria-hidden data-bend className="absolute end-0 top-1/2 h-px w-6 lg:hidden" />
          <h3 className="text-d2">
            <ProductLink slug={product.slug} onCarry={carry} className="decoration-honey decoration-2 underline-offset-[0.22em] hover:underline">
              {product.short}
            </ProductLink>
          </h3>
          <p className="mt-2 text-xl leading-relaxed text-pretty text-muted-foreground max-lg:text-lg">{product.tasting || product.summary}</p>
          <SizeWords product={product} value={variantId} onChange={setVariantId} className="-ms-2.5 mt-3 justify-start lg:mt-4" />
          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
            <LivePrice toman={variant.price} className="text-d4 font-medium" />
            <span className="flex items-center gap-1.5">
              <AddButton product={product} variantId={variant.id} label={t("افزودن به سبد", "Add to cart")} />
              <WishlistButton productId={product.id} name={product.name} />
            </span>
          </div>
        </div>
      </article>
    </li>
  );
}
