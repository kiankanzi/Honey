"use client";

import Link from "next/link";
import { Clock } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import type { CardProduct } from "@/lib/card";
import { minutes } from "@/lib/format";
import { cutoutFor, roomFor, roomProps, shortName } from "@/lib/honey";
import { cn } from "@/lib/utils";
import { AddButton } from "./add-button";
import { Jar } from "./jar";
import { settle } from "./motion";
import { Photo } from "./photo";
import { Segment } from "./segment";

export type MealRecipe = {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  totalMinutes: number;
  image: string;
  alt: string;
  honey: CardProduct | null;
};

/** Recipe categories by the meal they're for. A category we don't know yet still shows, under its own name. */
const groups = [
  { id: "breakfast", label: "Breakfast", has: ["Breakfast"] },
  { id: "lunch", label: "Lunch", has: ["Salads", "Sides"] },
  { id: "dinner", label: "Dinner", has: ["Mains", "Sharing"] },
  { id: "sweet", label: "Sweet", has: ["Baking", "Drinks"] },
];

/** Pick a meal, see what to cook, and put the honey it needs in the cart. */
export function Meals({ recipes, className }: { recipes: MealRecipe[]; className?: string }) {
  const known = groups.flatMap((g) => g.has);
  const extra = [...new Set(recipes.map((r) => r.category))].filter((c) => !known.includes(c)).map((c) => ({ id: c, label: c, has: [c] }));
  const meals = [...groups, ...extra]
    .map((g) => ({ ...g, recipes: recipes.filter((r) => g.has.includes(r.category)) }))
    .filter((g) => g.recipes.length);
  const [meal, setMeal] = useState(meals[0]?.id ?? "");
  const [picked, setPicked] = useState(0);
  const now = meals.find((m) => m.id === meal) ?? meals[0];
  if (!now) return null;
  const recipe = now.recipes[picked] ?? now.recipes[0];

  return (
    <div className={cn("grid gap-x-14 gap-y-7 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]", className)}>
      <div className="no-scrollbar -mx-5 overflow-x-auto px-5 py-1 md:mx-0 md:px-1 lg:col-span-2">
        <Segment
          aria-label="Meal"
          size="md"
          value={meal}
          onChange={(v) => {
            setMeal(v);
            setPicked(0);
          }}
          items={meals.map((m) => ({ value: m.id, label: m.label }))}
          className="max-w-none!"
        />
      </div>

      <Link href={`/recipes/${recipe.slug}`} tabIndex={-1} aria-hidden className="relative block aspect-4/3 overflow-hidden rounded-2xl bg-ivory lg:aspect-[1.15]">
        <AnimatePresence initial={false}>
          <motion.span
            key={recipe.slug}
            className="absolute inset-0"
            initial={{ opacity: 0, scale: 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0.999 }}
            transition={{ duration: 0.45, ease: settle }}
          >
            <Photo src={recipe.image} alt="" sizes="(min-width: 1024px) 46rem, 100vw" />
          </motion.span>
        </AnimatePresence>
      </Link>

      <div className="flex flex-col">
        <ul className={cn(now.recipes.length < 2 && "hidden")}>
          {now.recipes.map((r) => {
            const on = r.slug === recipe.slug;
            return (
              <li key={r.slug} className="border-b">
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => setPicked(now.recipes.indexOf(r))}
                  className={cn("flex w-full items-baseline justify-between gap-4 py-3.5 text-start text-base transition-colors", on ? "font-medium" : "text-muted-foreground hover:text-foreground")}
                >
                  {r.title}
                  <span className="shrink-0 text-sm text-muted-foreground tabular-nums">{minutes(r.totalMinutes)}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <div className="relative mt-6 flex-1">
          <AnimatePresence initial={false} mode="popLayout">
            <motion.article
              key={recipe.slug}
              data-product
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.28, ease: settle }}
              className="flex h-full flex-col"
            >
              <h3 className="text-d3">
                <Link href={`/recipes/${recipe.slug}`} className="decoration-1 underline-offset-4 hover:underline">
                  {recipe.title}
                </Link>
              </h3>
              <p className="mt-2.5 max-w-[52ch] leading-relaxed text-muted-foreground max-md:hidden">{recipe.excerpt}</p>
              <p className="mt-3 flex items-center gap-2 text-[0.9375rem] max-md:hidden">
                <Clock className="size-4 text-muted-foreground" strokeWidth={1.5} aria-hidden />
                {minutes(recipe.totalMinutes)}
              </p>
              <Link href={`/recipes/${recipe.slug}`} className="textlink mt-4 self-start py-1">
                Read the recipe
              </Link>
              {recipe.honey && <HoneyUsed product={recipe.honey} className="mt-6 lg:mt-auto" />}
            </motion.article>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

/** The honey a recipe calls for, ready to add. */
export function HoneyUsed({ product, className }: { product: CardProduct; className?: string }) {
  const cutout = cutoutFor(product.slug);
  const size = product.variants.find((v) => v.stock > 0);
  return (
    <div data-product className={cn("flex items-center gap-4 rounded-xl bg-ivory p-3 pe-4 max-[24rem]:flex-wrap max-[24rem]:pe-3", className)}>
      <span {...roomProps(roomFor(product))} className="room room-light relative flex h-20 w-17 shrink-0 items-end justify-center overflow-hidden rounded-[10px_10px_20px_20px] pb-2.5">
        {cutout ? <Jar src={cutout} sizes="3.5rem" className="w-12" /> : <Photo src={product.images[0]?.src ?? ""} alt="" sizes="68px" />}
      </span>
      <p className="min-w-0 flex-1 leading-snug">
        <span className="block text-sm text-muted-foreground">Made with</span>
        <Link href={`/shop/${product.slug}`} className="font-medium decoration-1 underline-offset-4 hover:underline">
          {shortName(product.name)}
        </Link>
        {size && <span className="block text-sm text-muted-foreground">{size.label}</span>}
      </p>
      <AddButton product={product} compact size="default" className="min-w-22 px-4 max-[24rem]:w-full" />
    </div>
  );
}
