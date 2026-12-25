import type { CardProduct } from "./card";
import { gradeFor, tasteOf } from "./honey";

/**
 * Matches honeys to one sentence: what it's for, how it tastes, how it pours.
 * Everything it knows comes from the catalogue: the colour reading, the "Good with" and
 * "Texture" lines on each product, and which honey each recipe uses.
 */
export type FinderHoney = {
  card: CardProduct;
  goodWith: string;
  texture: string;
  recipes: { slug: string; title: string; category: string }[];
};

export const uses = [
  { id: "breakfast", label: "toast and breakfast", words: /toast|yogurt|porridge|rye|shortbread|fruit|ice cream/i, recipes: ["Breakfast", "Baking"] },
  { id: "tea", label: "tea and cold drinks", words: /\btea\b|\bwater\b|drinks?/i, recipes: ["Drinks"] },
  { id: "cheese", label: "a cheese board", words: /cheese/i, recipes: ["Sharing"] },
  { id: "cooking", label: "cooking and glazes", words: /glaze|marinade|roast|dressing|pork|stir-fr/i, recipes: ["Mains", "Sides", "Salads"] },
] as const;

export const tastes = [
  { id: "any", label: "any way you like" },
  { id: "mild", label: "mild and light" },
  { id: "round", label: "warm and rounded" },
  { id: "bold", label: "dark and bitter" },
] as const;

export const textures = [
  { id: "any", label: "pours or spreads" },
  { id: "runny", label: "stays runny" },
  { id: "sets", label: "sets so you can spread it" },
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

export function rank(honeys: FinderHoney[], wish: Wish): Match[] {
  const use = uses.find((u) => u.id === wish.use)!;
  return honeys
    .map((honey, i): Match & { i: number } => {
      const { card, goodWith, texture, recipes } = honey;
      const reasons: Reason[] = [];
      let score = 0;

      const recipe = recipes.find((r) => (use.recipes as readonly string[]).includes(r.category));
      if (use.words.test(goodWith)) {
        score += 4;
        reasons.push({ ok: true, text: `Good with ${lower(goodWith)}` });
        if (recipe) score += 0.5;
      } else if (recipe) {
        score += 3;
        reasons.push({ ok: true, text: `We use it in ${recipe.title.charAt(0).toLowerCase() + recipe.title.slice(1)}` });
      } else if (goodWith) reasons.push({ ok: false, text: `Better with ${lower(goodWith)}` });

      if (card.pfund != null) {
        const grade = `${gradeFor(card.pfund).name}, ${card.pfund} mm on the colour scale`;
        if (wish.taste === "any") reasons.push({ ok: true, text: grade });
        else {
          const off = order.indexOf(tasteOf(card.pfund)) - order.indexOf(wish.taste);
          score += off === 0 ? 4 : Math.abs(off) === 1 ? 1 : -1;
          reasons.push(off === 0 ? { ok: true, text: grade } : { ok: false, text: `${off > 0 ? "Darker" : "Paler"} than you asked for` });
        }
      }

      if (texture) {
        const fits = wish.texture === "any" || (wish.texture === "sets" ? /(^|, )sets/i : /runny|liquid/i).test(texture);
        if (fits && wish.texture !== "any") score += 2.5;
        reasons.push({ ok: fits, text: texture });
      }
      if (!card.inStock) score -= 3;
      return { honey, score, reasons, i };
    })
    .sort((a, b) => b.score - a.score || a.i - b.i);
}
