import { sizeFa } from "@/lib/format";
import { pick, type Lang } from "@/lib/i18n";
import type { IngredientGroup, Spec } from "@/lib/types";

/* One item per line keeps these editable in a plain text box. */
export const listText = (items: string[]) => items.join("\n");
export const specsText = (specs: Spec[]) => specs.map((s) => `${s.label}: ${s.value}`).join("\n");
export const ingredientsText = (groups: IngredientGroup[]) =>
  groups.map((g) => [g.title && `${g.title}:`, ...g.items].filter(Boolean).join("\n")).join("\n\n");

/** An English value, or nothing if it's only the Persian one standing in for it. */
export function own<T>(en: T | null | undefined, fa: T | null | undefined): T | undefined {
  return en == null || JSON.stringify(en) === JSON.stringify(fa) ? undefined : en;
}

/** The name of a product, category, article or recipe in the language of the page. */
export const nameOf = (lang: Lang, row: { name: string; fa: { name: string } | null }) => pick(lang, row.fa?.name, row.name);
export const titleOf = (lang: Lang, row: { title: string; fa: { title: string } | null }) => pick(lang, row.fa?.title, row.title);
export const sizeOf = (lang: Lang, v: { label: string; labelFa: string | null }) => (lang === "fa" ? v.labelFa || sizeFa(v.label) || v.label : v.label);
