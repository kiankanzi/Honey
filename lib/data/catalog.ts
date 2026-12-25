import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { asc, eq, notInArray, sql } from "drizzle-orm";
import {
  categories,
  db,
  orderItems,
  orders,
  products,
  reviews,
  settings,
  users,
  variants,
} from "@/lib/db";
import { defaultSettings, type Settings } from "@/lib/settings";
import type { CategoryView, ProductView } from "@/lib/types";
import { phase } from "./phase";

/** Everything a visitor may see, best sellers first. */
export const getCatalog = () => readCatalog(phase());

async function readCatalog(phase: string): Promise<ProductView[]> {
  "use cache";
  cacheTag("catalog", `catalog-${phase}`);
  cacheLife("hours");

  const [rows, sizes, ratings, sales] = await Promise.all([
    db()
      .select({ product: products, category: categories })
      .from(products)
      .innerJoin(categories, eq(categories.id, products.categoryId))
      .where(eq(products.status, "active")),
    db().select().from(variants).orderBy(asc(variants.position), asc(variants.priceCents)),
    db()
      .select({
        productId: reviews.productId,
        average: sql<number>`avg(${reviews.rating})`,
        count: sql<number>`count(*)`,
      })
      .from(reviews)
      .where(eq(reviews.status, "approved"))
      .groupBy(reviews.productId),
    db()
      .select({ productId: orderItems.productId, sold: sql<number>`sum(${orderItems.qty})` })
      .from(orderItems)
      .innerJoin(orders, eq(orders.id, orderItems.orderId))
      .where(notInArray(orders.status, ["awaiting_payment", "cancelled"]))
      .groupBy(orderItems.productId),
  ]);

  return rows
    .map(({ product: p, category: c }) => {
      const own = sizes.filter((v) => v.productId === p.id);
      const rating = ratings.find((r) => r.productId === p.id);
      return {
        id: p.id,
        slug: p.slug,
        name: p.name,
        summary: p.summary,
        description: p.description,
        category: { slug: c.slug, name: c.name },
        pfund: p.pfund,
        tasting: p.tasting,
        origin: p.origin,
        storage: p.storage,
        specs: p.specs,
        contents: p.contents,
        images: p.images,
        variants: own.map(({ id, label, sku, priceCents, stock }) => ({
          id,
          label,
          sku,
          priceCents,
          stock,
        })),
        fromCents: Math.min(...own.map((v) => v.priceCents)),
        inStock: own.some((v) => v.stock > 0),
        isSeasonal: p.isSeasonal,
        isSample: p.isSample,
        sold: sales.find((s) => s.productId === p.id)?.sold ?? 0,
        rank: p.rank,
        createdAt: p.createdAt.getTime(),
        rating: rating ? { average: rating.average, count: rating.count } : null,
      };
    })
    .filter((p) => p.variants.length > 0)
    .sort((a, b) => b.sold - a.sold || a.rank - b.rank);
}

/** What the cart may suggest: the smallest size of everything that's in stock, best sellers first. */
export async function getExtras() {
  return (await getCatalog()).flatMap((p) => {
    const v = p.variants.find((x) => x.stock > 0);
    if (!v) return [];
    return [{ variantId: v.id, slug: p.slug, name: p.name, label: v.label, priceCents: v.priceCents, stock: v.stock, image: p.images[0]?.src ?? "" }];
  });
}

export async function getProduct(slug: string) {
  return (await getCatalog()).find((p) => p.slug === slug) ?? null;
}

export async function getCategories(): Promise<CategoryView[]> {
  "use cache";
  cacheTag("catalog");
  cacheLife("hours");
  const [rows, catalog] = await Promise.all([
    db().select().from(categories).orderBy(asc(categories.position)),
    getCatalog(),
  ]);
  return rows.map(({ id, slug, name, description }) => ({
    id,
    slug,
    name,
    description,
    count: catalog.filter((p) => p.category.slug === slug).length,
  }));
}

/** Same shelf first, then the nearest honeys by colour, then whatever sells. */
export async function getRelated(product: ProductView, limit = 4) {
  const distance = (p: ProductView) =>
    product.pfund != null && p.pfund != null ? Math.abs(p.pfund - product.pfund) : 200;
  return (await getCatalog())
    .filter((p) => p.id !== product.id)
    .sort(
      (a, b) =>
        Number(b.category.slug === product.category.slug) -
          Number(a.category.slug === product.category.slug) || distance(a) - distance(b),
    )
    .slice(0, limit);
}

export type ReviewView = {
  id: string;
  rating: number;
  title: string;
  body: string;
  author: string;
  createdAt: number;
};

export const getReviews = (productId: string) => readReviews(productId, phase());

async function readReviews(productId: string, phase: string): Promise<ReviewView[]> {
  "use cache";
  cacheTag("catalog", `catalog-${phase}`);
  cacheLife("hours");
  const rows = await db()
    .select({ review: reviews, name: users.name })
    .from(reviews)
    .innerJoin(users, eq(users.id, reviews.userId))
    .where(sql`${reviews.productId} = ${productId} and ${reviews.status} = 'approved'`)
    .orderBy(sql`${reviews.createdAt} desc`);
  return rows.map(({ review: r, name }) => {
    const [first, ...rest] = name.split(/\s+/);
    return {
      id: r.id,
      rating: r.rating,
      title: r.title,
      body: r.body,
      author: rest.length ? `${first} ${rest[rest.length - 1][0]}.` : first,
      createdAt: r.createdAt.getTime(),
    };
  });
}

export async function getSettings(): Promise<Settings> {
  "use cache";
  cacheTag("settings");
  cacheLife("hours");
  const rows = await db().select().from(settings);
  const stored = Object.fromEntries(rows.map((r) => [r.key, JSON.parse(r.value)]));
  return { ...defaultSettings, ...stored };
}
