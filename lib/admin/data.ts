import "server-only";
import { and, asc, count, desc, eq, gte, inArray, like, lte, ne, or, sql, sum } from "drizzle-orm";
import {
  articles,
  categories,
  db,
  messages,
  orderItems,
  orders,
  orderStatuses,
  products,
  recipes,
  reviews,
  subscribers,
  users,
  variants,
  type OrderStatus,
} from "@/lib/db";
import { latinDigits } from "@/lib/i18n";
import { fold, wordsOf } from "@/lib/search";

/* Read straight from the database, so the admin never shows a cached number. */

export const PAGE_SIZE = 30;
export const LOW_STOCK = 10;
const paidStatuses: OrderStatus[] = ["paid", "packed", "shipped", "delivered"];

const contains = (q: string) => `%${latinDigits(q).replace(/[%_]/g, "")}%`;

export async function getOverview() {
  const since = new Date(Date.now() - 30 * 86_400_000);
  const [byStatus, sales, low, [pending], [unread], recent] = await Promise.all([
    db().select({ status: orders.status, n: count() }).from(orders).groupBy(orders.status),
    db()
      .select({ currency: orders.currency, amount: sum(orders.total).mapWith(Number), n: count() })
      .from(orders)
      .where(and(inArray(orders.status, paidStatuses), gte(orders.createdAt, since)))
      .groupBy(orders.currency),
    db()
      .select({ id: variants.id, label: variants.label, labelFa: variants.labelFa, stock: variants.stock, name: products.name, fa: products.fa, productId: products.id })
      .from(variants)
      .innerJoin(products, eq(products.id, variants.productId))
      .where(and(lte(variants.stock, LOW_STOCK), eq(products.status, "active")))
      .orderBy(asc(variants.stock), asc(products.name)),
    db().select({ n: count() }).from(reviews).where(eq(reviews.status, "pending")),
    db().select({ n: count() }).from(messages).where(eq(messages.status, "new")),
    db().select().from(orders).orderBy(desc(orders.createdAt)).limit(6),
  ]);
  const n = (s: OrderStatus) => byStatus.find((b) => b.status === s)?.n ?? 0;
  return {
    awaiting: n("awaiting_payment"),
    toPack: n("paid"),
    toShip: n("packed"),
    /** Orders from before the shop sold in toman are in dollars, so there can be two sums. */
    sales: sales.sort((a) => (a.currency === "IRT" ? -1 : 1)),
    low,
    pendingReviews: pending.n,
    unread: unread.n,
    recent,
  };
}

export async function listProducts(q = "") {
  const [rows, sizes] = await Promise.all([
    db()
      .select({ product: products, category: categories })
      .from(products)
      .leftJoin(categories, eq(categories.id, products.categoryId))
      .orderBy(asc(products.rank), asc(products.name)),
    db().select().from(variants).orderBy(asc(variants.position)),
  ]);
  const words = wordsOf(q);
  return rows
    .filter(({ product: p }) => {
      const text = fold(`${p.name} ${p.fa?.name ?? ""}`);
      return words.every((w) => text.includes(w));
    })
    .map(({ product, category }) => ({
      ...product,
      category,
      variants: sizes.filter((v) => v.productId === product.id),
    }));
}

export async function getProductForEdit(id: string) {
  const [product] = await db().select().from(products).where(eq(products.id, id));
  if (!product) return null;
  const sizes = await db().select().from(variants).where(eq(variants.productId, id)).orderBy(asc(variants.position));
  return { ...product, variants: sizes };
}

export async function listCategories() {
  const [rows, counts] = await Promise.all([
    db().select().from(categories).orderBy(asc(categories.position)),
    db().select({ id: products.categoryId, n: count() }).from(products).groupBy(products.categoryId),
  ]);
  return rows.map((c) => ({ ...c, count: counts.find((x) => x.id === c.id)?.n ?? 0 }));
}

export async function listInventory() {
  return db()
    .select({
      id: variants.id,
      label: variants.label,
      labelFa: variants.labelFa,
      sku: variants.sku,
      stock: variants.stock,
      price: variants.priceToman,
      name: products.name,
      fa: products.fa,
      productId: products.id,
      status: products.status,
    })
    .from(variants)
    .innerJoin(products, eq(products.id, variants.productId))
    .orderBy(asc(products.rank), asc(products.name), asc(variants.position));
}

export const isOrderStatus = (v: unknown): v is OrderStatus => orderStatuses.includes(v as OrderStatus);

export async function listOrders({ status, q, page }: { status?: OrderStatus; q: string; page: number }) {
  const where = and(
    status && eq(orders.status, status),
    q ? or(like(orders.number, contains(q)), like(orders.email, contains(q)), like(orders.name, contains(q))) : undefined,
  );
  const [rows, [total]] = await Promise.all([
    db().select().from(orders).where(where).orderBy(desc(orders.createdAt)).limit(PAGE_SIZE).offset((page - 1) * PAGE_SIZE),
    db().select({ n: count() }).from(orders).where(where),
  ]);
  return { rows, total: total.n };
}

export async function getOrderForAdmin(id: string) {
  const [order] = await db().select().from(orders).where(eq(orders.id, id));
  if (!order) return null;
  return { ...order, items: await db().select().from(orderItems).where(eq(orderItems.orderId, id)) };
}

const paidIn = (currency: "IRT" | "USD") =>
  sql<number>`coalesce(sum(case when ${and(inArray(orders.status, paidStatuses), eq(orders.currency, currency))} then ${orders.total} end), 0)`;

export async function listCustomers({ q, page }: { q: string; page: number }) {
  const where = and(
    ne(users.role, "admin"),
    q ? or(like(users.email, contains(q)), like(users.name, contains(q))) : undefined,
  );
  const [rows, [total]] = await Promise.all([
    db()
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        createdAt: users.createdAt,
        orders: count(orders.id),
        paid: paidIn("IRT"),
        /** Orders from before the shop sold in toman. */
        paidUsd: paidIn("USD"),
      })
      .from(users)
      .leftJoin(orders, eq(orders.userId, users.id))
      .where(where)
      .groupBy(users.id)
      .orderBy(desc(users.createdAt))
      .limit(PAGE_SIZE)
      .offset((page - 1) * PAGE_SIZE),
    db().select({ n: count() }).from(users).where(where),
  ]);
  return { rows, total: total.n };
}

export const listArticles = () => db().select().from(articles).orderBy(desc(articles.publishedAt));
export const listRecipes = () => db().select().from(recipes).orderBy(desc(recipes.featured), asc(recipes.createdAt), asc(recipes.title));
export const getArticleForEdit = async (id: string) => (await db().select().from(articles).where(eq(articles.id, id)))[0] ?? null;
export const getRecipeForEdit = async (id: string) => (await db().select().from(recipes).where(eq(recipes.id, id)))[0] ?? null;

export const listReviews = () =>
  db()
    .select({ review: reviews, product: { name: products.name, fa: products.fa, slug: products.slug }, author: users.name })
    .from(reviews)
    .leftJoin(products, eq(products.id, reviews.productId))
    .leftJoin(users, eq(users.id, reviews.userId))
    .orderBy(sql`${reviews.status} = 'pending' desc`, desc(reviews.createdAt))
    .limit(200);

export const listMessages = () =>
  db().select().from(messages).orderBy(sql`${messages.status} = 'new' desc`, desc(messages.createdAt)).limit(200);
export const listSubscribers = () => db().select().from(subscribers).orderBy(desc(subscribers.createdAt));
