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
import { gramsIn, sizeFa } from "@/lib/format";
import { shortName } from "@/lib/honey";
import { pick, type Lang } from "@/lib/i18n";
import { fold } from "@/lib/search";
import { defaultSettings, type Settings } from "@/lib/settings";
import type { CategoryView, ProductView } from "@/lib/types";
import { phase } from "./phase";

/** Everything a visitor may see, best sellers first. */
export const getCatalog = (lang: Lang) => readCatalog(lang, phase());

/** A detail by any of the names it goes by, in the English table and the Persian one. */
const detail = (specs: { label: string; value: string }[], names: RegExp) => specs.filter((s) => names.test(s.label)).map((s) => s.value).join(" ");

async function readCatalog(lang: Lang, phase: string): Promise<ProductView[]> {
  "use cache";
  cacheTag("catalog", `catalog-${phase}`);
  cacheLife("hours");

  const [rows, sizes, ratings, sales] = await Promise.all([
    db()
      .select({ product: products, category: categories })
      .from(products)
      .innerJoin(categories, eq(categories.id, products.categoryId))
      .where(eq(products.status, "active")),
    db().select().from(variants).orderBy(asc(variants.position), asc(variants.priceToman)),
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
      // A size without a price in toman isn't for sale yet.
      const own = sizes.flatMap((v) => (v.productId === p.id && v.priceToman ? [{ ...v, price: v.priceToman }] : []));
      const rating = ratings.find((r) => r.productId === p.id);
      const { fa } = p;
      const names = { fa: fa?.name || p.name, en: p.name || fa?.name || "" };
      const specs = lang === "fa" ? (fa?.specs.length ? fa.specs : p.specs) : p.specs.length ? p.specs : (fa?.specs ?? []);
      const contents = lang === "fa" ? (fa?.contents.length ? fa.contents : p.contents) : p.contents.length ? p.contents : (fa?.contents ?? []);
      const every = [...p.specs, ...(fa?.specs ?? [])];
      return {
        id: p.id,
        slug: p.slug,
        name: names[lang],
        names,
        short: shortName(names[lang]),
        summary: pick(lang, fa?.summary, p.summary),
        description: pick(lang, fa?.description, p.description),
        category: { slug: c.slug, name: pick(lang, c.fa?.name, c.name) },
        pfund: p.pfund,
        tasting: pick(lang, fa?.tasting, p.tasting) || null,
        origin: pick(lang, fa?.origin, p.origin),
        storage: pick(lang, fa?.storage, p.storage),
        specs,
        contents,
        images: p.images.map((image, i) => ({ src: image.src, alt: pick(lang, fa?.alts[i], image.alt) })),
        variants: own.map((v) => ({
          id: v.id,
          label: lang === "fa" ? v.labelFa || sizeFa(v.label) || v.label : v.label,
          labels: { fa: v.labelFa || sizeFa(v.label) || v.label, en: v.label },
          sku: v.sku,
          price: v.price,
          grams: gramsIn(v.label),
          stock: v.stock,
        })),
        from: Math.min(...own.map((v) => v.price)),
        inStock: own.some((v) => v.stock > 0),
        isSeasonal: p.isSeasonal,
        isSample: p.isSample,
        sold: sales.find((s) => s.productId === p.id)?.sold ?? 0,
        rank: p.rank,
        createdAt: p.createdAt.getTime(),
        rating: rating ? { average: rating.average, count: rating.count } : null,
        words: {
          all: fold([names.fa, names.en, p.summary, fa?.summary, p.description, fa?.description, c.name, c.fa?.name, p.tasting, fa?.tasting, ...p.contents, ...(fa?.contents ?? [])].join(" ")),
          goodWith: fold(detail(every, /good with|همراه/i)),
          texture: fold(detail(every, /texture|بافت/i)),
        },
      };
    })
    .filter((p) => p.variants.length > 0)
    .sort((a, b) => b.sold - a.sold || a.rank - b.rank);
}

/** What the cart may suggest: the smallest size of everything that's in stock, best sellers first. */
export async function getExtras(lang: Lang) {
  return (await getCatalog(lang)).flatMap((p) => {
    const v = p.variants.find((x) => x.stock > 0);
    if (!v) return [];
    return [{ variantId: v.id, slug: p.slug, name: p.names, label: v.labels, price: v.price, stock: v.stock, image: p.images[0]?.src ?? "" }];
  });
}

export async function getProduct(lang: Lang, slug: string) {
  return (await getCatalog(lang)).find((p) => p.slug === slug) ?? null;
}

export async function getCategories(lang: Lang): Promise<CategoryView[]> {
  "use cache";
  cacheTag("catalog");
  cacheLife("hours");
  const [rows, catalog] = await Promise.all([
    db().select().from(categories).orderBy(asc(categories.position)),
    getCatalog(lang),
  ]);
  return rows.map(({ id, slug, name, description, fa }) => ({
    id,
    slug,
    name: pick(lang, fa?.name, name),
    description: pick(lang, fa?.description, description),
    count: catalog.filter((p) => p.category.slug === slug).length,
  }));
}

/** Same shelf first, then the nearest honeys by colour, then whatever sells. */
export async function getRelated(lang: Lang, product: ProductView, limit = 4) {
  const distance = (p: ProductView) =>
    product.pfund != null && p.pfund != null ? Math.abs(p.pfund - product.pfund) : 200;
  return (await getCatalog(lang))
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
