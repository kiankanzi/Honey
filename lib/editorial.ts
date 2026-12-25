import type { Both, Lang } from "./i18n";

/** Stored in English, shown in either language. The honey finder relies on the recipe ones. */
export const recipeCategories: Record<string, Both> = {
  Breakfast: { fa: "صبحانه", en: "Breakfast" },
  Baking: { fa: "کیک و شیرینی", en: "Baking" },
  Drinks: { fa: "نوشیدنی", en: "Drinks" },
  Sharing: { fa: "دورهمی", en: "Sharing" },
  Mains: { fa: "غذای اصلی", en: "Mains" },
  Sides: { fa: "کنار غذا", en: "Sides" },
  Salads: { fa: "سالاد", en: "Salads" },
};
export const articleCategories: Record<string, Both> = {
  Tasting: { fa: "چشیدن", en: "Tasting" },
  Keeping: { fa: "نگهداری", en: "Keeping" },
  Beekeeping: { fa: "زنبورداری", en: "Beekeeping" },
  Cooking: { fa: "آشپزی", en: "Cooking" },
};
export const difficulties: Record<string, Both> = {
  Easy: { fa: "آسان", en: "Easy" },
  Medium: { fa: "متوسط", en: "Medium" },
  Involved: { fa: "پرکار", en: "Involved" },
};
export const recipeCategory = (lang: Lang, id: string) => recipeCategories[id]?.[lang] ?? id;
export const articleCategory = (lang: Lang, id: string) => articleCategories[id]?.[lang] ?? id;
export const difficulty = (lang: Lang, id: string) => difficulties[id]?.[lang] ?? id;
