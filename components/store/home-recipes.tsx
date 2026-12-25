"use client";

import { useState } from "react";
import type { RecipeView } from "@/lib/data/editorial";
import type { Both } from "@/lib/i18n";
import { useLang, useTwo } from "./lang";
import { Segment } from "./segment";
import { RecipeCard } from "./story-cards";

export type HomeRecipe = Pick<RecipeView, "id" | "slug" | "title" | "excerpt" | "cover" | "totalMinutes" | "difficulty" | "productSlug" | "category" | "categoryName">;

/** Recipe categories by the meal they're for. A category we don't know yet still shows, under its own name. */
const groups: { id: string; label: Both; has: string[] }[] = [
  { id: "breakfast", label: { fa: "صبحانه", en: "Breakfast" }, has: ["Breakfast", "Baking"] },
  { id: "lunch", label: { fa: "ناهار", en: "Lunch" }, has: ["Salads", "Sides"] },
  { id: "dinner", label: { fa: "شام", en: "Dinner" }, has: ["Mains", "Sharing"] },
  { id: "drinks", label: { fa: "نوشیدنی", en: "Drinks" }, has: ["Drinks"] },
];

/** Pick a meal and see what to cook. On a phone the dishes are pushed along sideways. */
export function HomeRecipes({ recipes }: { recipes: HomeRecipe[] }) {
  const lang = useLang();
  const t = useTwo();
  const known = groups.flatMap((g) => g.has);
  const extra = [...new Map(recipes.map((r) => [r.category, r.categoryName]))].filter(([c]) => !known.includes(c)).map(([c, name]) => ({ id: c, label: { fa: name, en: name }, has: [c] }));
  const meals = [...groups, ...extra].map((g) => ({ ...g, recipes: recipes.filter((r) => g.has.includes(r.category)) })).filter((g) => g.recipes.length);
  const [meal, setMeal] = useState(meals[0]?.id ?? "");
  const now = meals.find((m) => m.id === meal) ?? meals[0];
  if (!now) return null;
  // The chosen meal first, then others, so there is always a full row.
  const shown = [...now.recipes, ...recipes.filter((r) => !now.recipes.includes(r))].slice(0, 3);
  return (
    <>
      <Segment aria-label={t("وعده", "Meal")} value={now.id} onChange={setMeal} items={meals.map((m) => ({ value: m.id, label: m.label[lang] }))} className="mb-5 max-sm:w-full" />
      <ul key={now.id} className="no-scrollbar -mx-4 -my-3 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 py-3 md:mx-0 md:grid md:snap-none md:grid-cols-3 md:gap-5 md:overflow-visible md:px-0">
        {shown.map((r, i) => (
          <li key={r.id} className="rise w-[82%] shrink-0 snap-center md:w-auto" style={{ "--i": i } as React.CSSProperties}>
            <RecipeCard recipe={r} sizes="(min-width: 768px) 26rem, 80vw" />
          </li>
        ))}
      </ul>
    </>
  );
}
