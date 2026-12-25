import type { Both } from "./i18n";
import type { ImageRef, Spec } from "./db/schema";

export type { Address, ArticleFa, CategoryFa, ImageRef, IngredientGroup, OrderStatus, ProductFa, RecipeFa, Spec } from "./db/schema";

export type VariantView = {
  id: string;
  label: string;
  /** Both languages, for the cart, which outlives a change of language. */
  labels: Both;
  sku: string;
  /** Whole toman. */
  price: number;
  grams: number | null;
  stock: number;
};

export type ProductView = {
  id: string;
  slug: string;
  name: string;
  names: Both;
  /** The flower alone: "Acacia" once the page has said it's about honey. */
  short: string;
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
  from: number;
  inStock: boolean;
  isSeasonal: boolean;
  isSample: boolean;
  sold: number;
  rank: number;
  createdAt: number;
  /** Null until at least one review by a buyer has been approved. */
  rating: { average: number; count: number } | null;
  /** Lower case, both languages: what search and the finder read. */
  words: { all: string; goodWith: string; texture: string };
};

export type CategoryView = {
  id: string;
  slug: string;
  name: string;
  description: string;
  count: number;
};
