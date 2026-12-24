import type { ProductView } from "./types";

export type CardProduct = Pick<
  ProductView,
  | "id"
  | "slug"
  | "name"
  | "summary"
  | "category"
  | "pfund"
  | "tasting"
  | "images"
  | "variants"
  | "fromCents"
  | "inStock"
  | "isSeasonal"
  | "rating"
  | "sold"
  | "rank"
  | "createdAt"
>;

/** Only what a card and its quick view need, so listings stay light. */
export const toCard = (p: ProductView): CardProduct => ({
  id: p.id,
  slug: p.slug,
  name: p.name,
  summary: p.summary,
  category: p.category,
  pfund: p.pfund,
  tasting: p.tasting,
  images: p.images.slice(0, 2),
  variants: p.variants,
  fromCents: p.fromCents,
  inStock: p.inStock,
  isSeasonal: p.isSeasonal,
  rating: p.rating,
  sold: p.sold,
  rank: p.rank,
  createdAt: p.createdAt,
});
