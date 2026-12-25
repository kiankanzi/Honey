import type { CardProduct } from "./card";
import { hits, wordsOf } from "./search";

export const colours = [
  { id: "pale", label: { fa: "روشن", en: "Pale" }, from: 0, to: 34 },
  { id: "amber", label: { fa: "کهربایی", en: "Amber" }, from: 34, to: 85 },
  { id: "dark", label: { fa: "تیره", en: "Dark" }, from: 85, to: Infinity },
] as const;

/** In toman. */
export const prices = [
  { id: "low", label: { fa: "تا ۵۰۰ هزار", en: "Under 500,000" }, from: 0, to: 500_000 },
  { id: "mid", label: { fa: "۵۰۰ هزار تا ۱ میلیون", en: "500,000 to 1 million" }, from: 500_000, to: 1_000_001 },
  { id: "high", label: { fa: "بالای ۱ میلیون", en: "Over 1 million" }, from: 1_000_001, to: Infinity },
] as const;

export const sorts = [
  { id: "popular", label: { fa: "پرفروش‌ترین", en: "Most popular" } },
  { id: "newest", label: { fa: "تازه‌ترین", en: "Newest" } },
  { id: "price-up", label: { fa: "ارزان‌ترین", en: "Price, low to high" } },
  { id: "price-down", label: { fa: "گران‌ترین", en: "Price, high to low" } },
  { id: "colour", label: { fa: "از روشن تا تیره", en: "Colour, light to dark" } },
] as const;

export type Params = { get(name: string): string | null };

/** The filters that can be taken away one at a time. */
export const filterKeys = ["category", "colour", "price", "stock", "q"] as const;
export type FilterKey = (typeof filterKeys)[number];

/** For a search with no results: how many products each filter is hiding on its own. */
export function without(products: CardProduct[], params: Params) {
  return filterKeys
    .filter((k) => params.get(k))
    .map((key) => ({ key, count: applyFilters(products, { get: (n) => (n === key ? null : params.get(n)) }).length }))
    .filter((x) => x.count > 0)
    .sort((a, b) => b.count - a.count);
}

export const matchesText = (p: CardProduct, q: string) => hits(wordsOf(q), p.words);

export function applyFilters(products: CardProduct[], params: Params) {
  const category = params.get("category");
  const colour = colours.find((c) => c.id === params.get("colour"));
  const price = prices.find((c) => c.id === params.get("price"));
  const q = params.get("q")?.trim() ?? "";

  const found = products.filter(
    (p) =>
      (!category || p.category.slug === category) &&
      (!colour || (p.pfund != null && p.pfund > colour.from && p.pfund <= colour.to)) &&
      (!price || (p.from >= price.from && p.from < price.to)) &&
      (params.get("stock") !== "1" || p.inStock) &&
      (!q || matchesText(p, q)),
  );

  const by: Record<string, (a: CardProduct, b: CardProduct) => number> = {
    popular: (a, b) => b.sold - a.sold || a.rank - b.rank,
    newest: (a, b) => b.createdAt - a.createdAt,
    "price-up": (a, b) => a.from - b.from,
    "price-down": (a, b) => b.from - a.from,
    colour: (a, b) => (a.pfund ?? 999) - (b.pfund ?? 999),
  };
  return found.sort(by[params.get("sort") ?? "popular"] ?? by.popular);
}
