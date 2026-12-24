import type { ImageRef, Spec } from "./db/schema";

export type { Address, ImageRef, IngredientGroup, OrderStatus, Spec } from "./db/schema";

export type VariantView = {
  id: string;
  label: string;
  sku: string;
  priceCents: number;
  stock: number;
};

export type ProductView = {
  id: string;
  slug: string;
  name: string;
  summary: string;
  description: string;
  category: { slug: string; name: string };
  pfund: number | null;
  tasting: string | null;
  origin: string;
  storage: string;
  specs: Spec[];
  contents: string[];
  images: ImageRef[];
  variants: VariantView[];
  fromCents: number;
  inStock: boolean;
  isSeasonal: boolean;
  isSample: boolean;
  sold: number;
  rank: number;
  createdAt: number;
  /** Null until at least one review by a buyer has been approved. */
  rating: { average: number; count: number } | null;
};

export type CategoryView = {
  id: string;
  slug: string;
  name: string;
  description: string;
  count: number;
};
