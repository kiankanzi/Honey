import { and, eq, isNull } from "drizzle-orm";
import type { Db } from "../connect";
import { articles, categories, products, recipes, variants } from "../schema";
import { seedArticles } from "./articles";
import { articlesFa } from "./fa/articles";
import { categoriesFa, productsFa, tomanPrices } from "./fa/products";
import { recipesFa } from "./fa/recipes";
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

/**
 * Gives the sample content its Persian text and toman prices. Runs on every deploy, because a shop
 * that was set up earlier has the samples without them. It only ever fills what's empty: anything
 * written in the admin stays, and so does anything that isn't a sample.
 */
export async function fillPersian(db: Db) {
  for (const [slug, fa] of Object.entries(categoriesFa))
    await db.update(categories).set({ fa }).where(and(eq(categories.slug, slug), isNull(categories.fa)));
  for (const [slug, fa] of Object.entries(productsFa))
    await db.update(products).set({ fa }).where(and(eq(products.slug, slug), eq(products.isSample, true), isNull(products.fa)));
  for (const [slug, fa] of Object.entries(articlesFa))
    await db.update(articles).set({ fa }).where(and(eq(articles.slug, slug), eq(articles.isSample, true), isNull(articles.fa)));
  for (const [slug, fa] of Object.entries(recipesFa))
    await db.update(recipes).set({ fa }).where(and(eq(recipes.slug, slug), eq(recipes.isSample, true), isNull(recipes.fa)));

  const samples = new Set((await db.select({ id: products.id }).from(products).where(eq(products.isSample, true))).map((p) => p.id));
  const unpriced = await db.select({ id: variants.id, sku: variants.sku, productId: variants.productId }).from(variants).where(isNull(variants.priceToman));
  for (const v of unpriced)
    if (samples.has(v.productId) && tomanPrices[v.sku])
      await db.update(variants).set({ priceToman: tomanPrices[v.sku] }).where(eq(variants.id, v.id));

  // The first photos had English labels. A sample that still shows one gets the photo that replaced it.
  const newer = (src: string) => src.replace(/^\/images\/(jar-(?:wildflower|acacia|lavender|chestnut|forest|ginger)|propolis|gift-box|set-winter|set-tasting|lineup)\.webp$/, "/images/fa/$1.webp");
  for (const p of await db.select({ id: products.id, images: products.images }).from(products).where(eq(products.isSample, true)))
    if (p.images.some((i) => newer(i.src) !== i.src))
      await db.update(products).set({ images: p.images.map((i) => ({ ...i, src: newer(i.src) })) }).where(eq(products.id, p.id));
  for (const a of await db.select({ id: articles.id, cover: articles.cover }).from(articles).where(eq(articles.isSample, true)))
    if (newer(a.cover.src) !== a.cover.src) await db.update(articles).set({ cover: { ...a.cover, src: newer(a.cover.src) } }).where(eq(articles.id, a.id));
}
