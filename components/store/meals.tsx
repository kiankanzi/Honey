"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import type { CardProduct } from "@/lib/card";
import type { Meal } from "@/lib/data/story";
import { minutes } from "@/lib/format";
import { cutoutFor, roomFor, roomProps } from "@/lib/honey";
import type { Both } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { AddButton } from "./add-button";
import { Jar } from "./jar";
import { Link, useLang, useTwo } from "./lang";
import { settle } from "./motion";
import { Photo } from "./photo";

/** Recipe categories by the meal they're for. A category we don't know yet still shows, under its own name. */
const groups: { id: string; label: Both; has: string[] }[] = [
  { id: "breakfast", label: { fa: "صبحانه", en: "Breakfast" }, has: ["Breakfast"] },
  { id: "lunch", label: { fa: "ناهار", en: "Lunch" }, has: ["Salads", "Sides"] },
  { id: "dinner", label: { fa: "شام", en: "Dinner" }, has: ["Mains", "Sharing"] },
  { id: "sweet", label: { fa: "شیرینی و نوشیدنی", en: "Sweets and drinks" }, has: ["Baking", "Drinks"] },
];

/** Pick a meal and its plate comes to the table, with the honey it needs beside it. */
export function Meals({ recipes, className }: { recipes: Meal[]; className?: string }) {
  const lang = useLang();
  const t = useTwo();
  const known = groups.flatMap((g) => g.has);
  const extra = [...new Map(recipes.map((r) => [r.category, r.categoryName]))].filter(([c]) => !known.includes(c)).map(([c, name]) => ({ id: c, label: { fa: name, en: name }, has: [c] }));
  const meals = [...groups, ...extra].map((g) => ({ ...g, recipes: recipes.filter((r) => g.has.includes(r.category)) })).filter((g) => g.recipes.length);
  const [meal, setMeal] = useState(meals[0]?.id ?? "");
  const [picked, setPicked] = useState(0);
  const now = meals.find((m) => m.id === meal) ?? meals[0];
  if (!now) return null;
  const recipe = now.recipes[picked] ?? now.recipes[0];
  const others = now.recipes.filter((r) => r !== recipe);

  return (
    <div className={cn("grid items-center gap-x-6 gap-y-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]", className)}>
      <div className="relative z-2 max-lg:order-2">
        <div role="group" aria-label={t("وعده", "Meal")} className="flex flex-wrap gap-x-5 gap-y-1 max-lg:hidden">
          <MealWords meals={meals} now={now.id} onPick={(id) => (setMeal(id), setPicked(0))} />
        </div>
        <div className="relative lg:mt-10 lg:min-h-80">
          <AnimatePresence initial={false} mode="popLayout">
            <motion.article key={recipe.slug} data-product initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: 0.14 } }} transition={{ duration: 0.5, ease: settle }}>
              <h3 className="text-d2">
                <Link href={`/recipes/${recipe.slug}`} className="decoration-honey decoration-2 underline-offset-[0.22em] hover:underline">
                  {recipe.title}
                </Link>
              </h3>
              <p className="mt-3 max-w-[46ch] text-lg text-pretty text-muted-foreground">{recipe.excerpt}</p>
              <p className="mt-4 flex flex-wrap items-baseline gap-x-6 gap-y-2 text-lg">
                <Link href={`/recipes/${recipe.slug}`} className="textlink py-1 font-medium">
                  {t("دستور کامل", "Read the recipe")}
                </Link>
                <span className="text-muted-foreground">{minutes(lang, recipe.totalMinutes)}</span>
              </p>
              {recipe.honey && <HoneyUsed product={recipe.honey} className="mt-7 max-w-md" />}
            </motion.article>
          </AnimatePresence>
        </div>
      </div>

      <div className="relative max-lg:order-1">
        <div role="group" aria-label={t("وعده", "Meal")} className="mb-5 flex flex-wrap justify-center gap-x-4 lg:hidden">
          <MealWords meals={meals} now={now.id} onPick={(id) => (setMeal(id), setPicked(0))} />
        </div>
        <div className="relative mx-auto aspect-square w-[min(100%,46rem)] max-lg:w-[88%] lg:-me-[6%] lg:ms-auto">
          {/* The plate turns a little as it's put down. */}
          <AnimatePresence initial={false} mode="popLayout">
            <motion.div
              key={recipe.slug}
              className="absolute inset-0 rounded-full bg-milk p-[3.2%] shadow-[0_50px_70px_-50px_rgb(51_32_15/0.55),0_10px_24px_-14px_rgb(51_32_15/0.35)]"
              initial={{ opacity: 0, rotate: lang === "fa" ? 26 : -26, x: lang === "fa" ? "-16%" : "16%" }}
              animate={{ opacity: 1, rotate: 0, x: 0 }}
              exit={{ opacity: 0, rotate: lang === "fa" ? -14 : 14, transition: { duration: 0.35, ease: settle } }}
              transition={{ duration: 0.95, ease: settle, opacity: { duration: 0.4 } }}
            >
              <Link href={`/recipes/${recipe.slug}`} tabIndex={-1} aria-hidden className="relative block size-full overflow-hidden rounded-full shadow-[inset_0_0_0_1px_rgb(51_32_15/0.08)]">
                <Photo src={recipe.image} alt="" sizes="(min-width: 1024px) 46rem, 88vw" />
              </Link>
            </motion.div>
          </AnimatePresence>
        </div>
        {others.length > 0 && (
          <ul className="relative z-2 -mt-[9%] flex justify-center gap-3 lg:absolute lg:start-0 lg:bottom-[2%] lg:mt-0 lg:gap-4">
            {others.slice(0, 3).map((r) => (
              <li key={r.slug}>
                <button type="button" aria-label={t(`نشان دادن ${r.title}`, `Show ${r.title}`)} title={r.title} onClick={() => setPicked(now.recipes.indexOf(r))} className="group relative block size-22 rounded-full bg-milk p-1.5 shadow-[0_16px_26px_-16px_rgb(51_32_15/0.6)] transition-transform duration-500 ease-settle hover:-translate-y-1 md:size-32">
                  <span className="relative block size-full overflow-hidden rounded-full">
                    <Photo src={r.image} alt="" sizes="8rem" className="transition-transform duration-700 ease-settle group-hover:rotate-6 group-hover:scale-110" />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function MealWords({ meals, now, onPick }: { meals: { id: string; label: Both }[]; now: string; onPick: (id: string) => void }) {
  const lang = useLang();
  return meals.map((m) => (
    <button
      key={m.id}
      type="button"
      aria-pressed={m.id === now}
      onClick={() => onPick(m.id)}
      className={cn(
        "heading relative py-2 text-d4 transition-colors duration-400 after:absolute after:inset-x-0 after:bottom-0.5 after:h-1 after:origin-center after:rounded-full after:bg-honey after:transition-transform after:duration-500 after:ease-settle",
        m.id === now ? "text-foreground after:scale-x-100" : "text-muted-foreground after:scale-x-0 hover:text-foreground hover:after:scale-x-50",
      )}
    >
      {m.label[lang]}
    </button>
  ));
}

/** The honey a recipe calls for, ready to add. */
export function HoneyUsed({ product, className }: { product: CardProduct; className?: string }) {
  const t = useTwo();
  const cutout = cutoutFor(product.slug);
  const size = product.variants.find((v) => v.stock > 0);
  return (
    <div data-product className={cn("flex items-center gap-4 rounded-full bg-milk p-2 pe-3 max-[24rem]:flex-wrap max-[24rem]:rounded-3xl", className)}>
      <span {...roomProps(roomFor(product))} className="room room-light relative flex size-20 shrink-0 items-end justify-center overflow-hidden rounded-full pb-1.5">
        {cutout ? <Jar src={cutout} sizes="3.5rem" className="w-13" /> : <Photo src={product.images[0]?.src ?? ""} alt="" sizes="80px" />}
      </span>
      <p className="min-w-0 flex-1 leading-snug">
        <span className="block text-sm text-muted-foreground">{t("با این عسل", "Made with")}</span>
        <Link href={`/shop/${product.slug}`} className="font-medium decoration-1 underline-offset-4 hover:underline">
          {product.name}
        </Link>
        {size && <span className="block text-sm text-muted-foreground">{size.label}</span>}
      </p>
      <AddButton product={product} variantId={size?.id} compact size="default" className="px-4 max-[24rem]:w-full" />
    </div>
  );
}
