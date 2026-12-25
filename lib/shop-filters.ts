import type { CardProduct } from "./card";

export const colours = [
  { id: "pale", label: "Pale", from: 0, to: 34 },
  { id: "amber", label: "Amber", from: 34, to: 85 },
  { id: "dark", label: "Dark", from: 85, to: Infinity },
] as const;

export const prices = [
  { id: "under-15", label: "Under $15", from: 0, to: 1500 },
  { id: "15-30", label: "$15 to $30", from: 1500, to: 3001 },
  { id: "over-30", label: "Over $30", from: 3001, to: Infinity },
] as const;

export const sorts = [
  { id: "popular", label: "Most popular" },
  { id: "newest", label: "Newest" },
  { id: "price-up", label: "Price, low to high" },
  { id: "price-down", label: "Price, high to low" },
  { id: "colour", label: "Colour, light to dark" },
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

export function matchesText(p: CardProduct, q: string) {
  const hay = `${p.name} ${p.summary} ${p.category.name} ${p.tasting ?? ""}`.toLowerCase();
  return q
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => hay.includes(word));
}

export function applyFilters(products: CardProduct[], params: Params) {
  const category = params.get("category");
  const colour = colours.find((c) => c.id === params.get("colour"));
  const price = prices.find((c) => c.id === params.get("price"));
  const q = params.get("q")?.trim() ?? "";

  const found = products.filter(
    (p) =>
      (!category || p.category.slug === category) &&
      (!colour || (p.pfund != null && p.pfund > colour.from && p.pfund <= colour.to)) &&
      (!price || (p.fromCents >= price.from && p.fromCents < price.to)) &&
      (params.get("stock") !== "1" || p.inStock) &&
      (!q || matchesText(p, q)),
  );

  const by: Record<string, (a: CardProduct, b: CardProduct) => number> = {
    popular: (a, b) => b.sold - a.sold || a.rank - b.rank,
    newest: (a, b) => b.createdAt - a.createdAt,
    "price-up": (a, b) => a.fromCents - b.fromCents,
    "price-down": (a, b) => b.fromCents - a.fromCents,
    colour: (a, b) => (a.pfund ?? 999) - (b.pfund ?? 999),
  };
  return found.sort(by[params.get("sort") ?? "popular"] ?? by.popular);
}
