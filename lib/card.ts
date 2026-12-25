import type { ProductView } from "./types";

export type CardProduct = Pick<
  ProductView,
  | "id"
  | "slug"
  | "name"
  | "names"
  | "short"
  | "summary"
  | "category"
  | "pfund"
  | "tasting"
  | "images"
  | "variants"
  | "from"
  | "inStock"
  | "isSeasonal"
  | "rating"
  | "sold"
  | "rank"
  | "createdAt"
> & { words: string };

/** Only what a card and its quick view need, so listings stay light. */
export const toCard = (p: ProductView): CardProduct => ({
  id: p.id,
  slug: p.slug,
  name: p.name,
  names: p.names,
  short: p.short,
  summary: p.summary,
  category: p.category,
  pfund: p.pfund,
  tasting: p.tasting,
  images: p.images.slice(0, 2),
  variants: p.variants,
  from: p.from,
  inStock: p.inStock,
  isSeasonal: p.isSeasonal,
  rating: p.rating,
  sold: p.sold,
  rank: p.rank,
  createdAt: p.createdAt,
  words: p.words.all,
});
