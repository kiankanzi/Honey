import type { CardProduct } from "./card";
import { gradeFor, tasteOf } from "./honey";
import { digits, type Lang } from "./i18n";

/**
 * Matches honeys to one sentence: what it's for, how it tastes, how it pours.
 * Everything it knows comes from the catalogue: the colour reading, the "Good with" and
 * "Texture" lines on each product, and which honey each recipe uses.
 */
export type FinderHoney = {
  card: CardProduct;
  goodWith: string;
  texture: string;
  /** The same two lines in both languages, for matching. */
  words: { goodWith: string; texture: string };
  recipes: { slug: string; title: string; category: string }[];
  /** When it comes in: «اوایل مرداد», and where that is in the year, 0 to 12. */
  harvest: { label: string; at: number } | null;
};

export const uses = [
  {
    id: "breakfast",
    label: { fa: "صبحانه", en: "breakfast" },
    words: /toast|yogurt|porridge|rye|shortbread|fruit|ice cream|نان|ماست|صبحانه|حلیم|کره|میوه|بستنی|پنکیک|بیسکویت/i,
    recipes: ["Breakfast", "Baking"],
  },
  { id: "tea", label: { fa: "چای و نوشیدنی", en: "tea and cold drinks" }, words: /\btea\b|\bwater\b|drinks?|چای|دمنوش|نوشیدنی|شربت/i, recipes: ["Drinks"] },
  { id: "cheese", label: { fa: "پنیر و گردو", en: "a cheese board" }, words: /cheese|پنیر/i, recipes: ["Sharing"] },
  {
    id: "cooking",
    label: { fa: "آشپزی", en: "cooking and glazes" },
    words: /glaze|marinade|roast|dressing|pork|stir-fr|سالاد|مرغ|کباب|تنوری|مزه ?دار|سس|گوشت|سبزیجات/i,
    recipes: ["Mains", "Sides", "Salads"],
  },
] as const;

export const tastes = [
  { id: "any", label: { fa: "با هر طعمی", en: "any way you like" } },
  { id: "mild", label: { fa: "با طعم ملایم", en: "mild and light" } },
  { id: "round", label: { fa: "با طعم گرم و متعادل", en: "warm and rounded" } },
  { id: "bold", label: { fa: "با طعم تیره و کمی تلخ", en: "dark and bitter" } },
] as const;

export const textures = [
  { id: "any", label: { fa: "روان باشد یا سفت", en: "pours or spreads" } },
  { id: "runny", label: { fa: "روان بماند", en: "stays runny" } },
  { id: "sets", label: { fa: "آرام سفت شود", en: "sets so you can spread it" } },
] as const;

export type Wish = {
  use: (typeof uses)[number]["id"];
  taste: (typeof tastes)[number]["id"];
  texture: (typeof textures)[number]["id"];
};
export const firstWish: Wish = { use: "breakfast", taste: "any", texture: "any" };

const known = <T extends readonly { id: string }[]>(list: T, id: string | null | undefined, or: T[number]["id"]) =>
  (list.some((x) => x.id === id) ? id : or) as T[number]["id"];

/** Reads a wish out of an address, ignoring anything it doesn't know. */
export const wishFrom = (params: { get(name: string): string | null }): Wish => ({
  use: known(uses, params.get("for"), firstWish.use),
  taste: known(tastes, params.get("taste"), "any"),
  texture: known(textures, params.get("texture"), "any"),
});

export function wishQuery(w: Wish) {
  const q = new URLSearchParams({ for: w.use });
  if (w.taste !== "any") q.set("taste", w.taste);
  if (w.texture !== "any") q.set("texture", w.texture);
  return q.toString();
}

export type Reason = { ok: boolean; text: string };
export type Match = { honey: FinderHoney; score: number; reasons: Reason[] };

const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
const order = ["mild", "round", "bold"];

export function rank(lang: Lang, honeys: FinderHoney[], wish: Wish): Match[] {
  const use = uses.find((u) => u.id === wish.use)!;
  const fa = lang === "fa";
  return honeys
    .map((honey, i): Match & { i: number } => {
      const { card, goodWith, texture, recipes, words } = honey;
      const reasons: Reason[] = [];
      let score = 0;

      const recipe = recipes.find((r) => (use.recipes as readonly string[]).includes(r.category));
      if (use.words.test(words.goodWith)) {
        score += 4;
        reasons.push({ ok: true, text: fa ? `کنار ${goodWith}` : `Good with ${lower(goodWith)}` });
        if (recipe) score += 0.5;
      } else if (recipe) {
        score += 3;
        reasons.push({ ok: true, text: fa ? `در «${recipe.title}» همین را می‌ریزیم` : `We use it in ${lower(recipe.title)}` });
      } else if (goodWith) reasons.push({ ok: false, text: fa ? `بیشتر به ${goodWith} می‌آید` : `Better with ${lower(goodWith)}` });

      if (card.pfund != null) {
        const grade = gradeFor(card.pfund).name[lang];
        const text = fa ? `${grade}، ${digits(lang, card.pfund)} میلی‌متر در مقیاس رنگ` : `${grade}, ${card.pfund} mm on the colour scale`;
        if (wish.taste === "any") reasons.push({ ok: true, text });
        else {
          const off = order.indexOf(tasteOf(card.pfund)) - order.indexOf(wish.taste);
          score += off === 0 ? 4 : Math.abs(off) === 1 ? 1 : -1;
          const missed = fa ? (off > 0 ? "تیره‌تر از چیزی که خواستید" : "روشن‌تر از چیزی که خواستید") : `${off > 0 ? "Darker" : "Paler"} than you asked for`;
          reasons.push(off === 0 ? { ok: true, text } : { ok: false, text: missed });
        }
      }

      if (texture) {
        const fits = wish.texture === "any" || (wish.texture === "sets" ? /(^|, )sets|سفت|شکرک|مالید/i : /runny|liquid|روان/i).test(words.texture);
        if (fits && wish.texture !== "any") score += 2.5;
        reasons.push({ ok: fits, text: texture });
      }
      if (!card.inStock) score -= 3;
      return { honey, score, reasons, i };
    })
    .sort((a, b) => b.score - a.score || a.i - b.i);
}
