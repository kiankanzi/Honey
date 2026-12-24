import type { Db } from "../connect";
import { articles, categories, products, recipes, variants } from "../schema";
import { seedArticles } from "./articles";
import { seedCategories, seedProducts } from "./products";
import { seedRecipes } from "./recipes";

/** Sample content. Everything here is marked is_sample so the shop can tell it from the real thing. */
export async function seed(db: Db) {
  const start = Date.UTC(2026, 8, 1);
  await db.insert(categories).values(seedCategories);
  await db.insert(products).values(
    seedProducts.map((p) => ({
      ...p,
      isSample: true,
      // Spread out so that "newest" has something to sort by.
      createdAt: new Date(start + (p.rank ?? 0) * 7 * 86_400_000),
    })),
  );
  await db
    .insert(variants)
    .values(seedProducts.flatMap((p) => p.sizes.map((v) => ({ ...v, productId: p.id }))));
  await db.insert(recipes).values(
    seedRecipes.map((r, i) => ({ ...r, isSample: true, createdAt: new Date(start + i * 86_400_000) })),
  );
  await db.insert(articles).values(seedArticles.map((a) => ({ ...a, isSample: true })));
}
