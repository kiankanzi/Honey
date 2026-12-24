import "server-only";
import { and, desc, eq, inArray, ne } from "drizzle-orm";
import { db, orderItems, orders, reviews } from "@/lib/db";

export async function getOrders(userId: string) {
  const rows = await db().select().from(orders).where(eq(orders.userId, userId)).orderBy(desc(orders.createdAt));
  const items = rows.length
    ? await db()
        .select()
        .from(orderItems)
        .where(inArray(orderItems.orderId, rows.map((o) => o.id)))
    : [];
  return rows.map((o) => ({ ...o, items: items.filter((i) => i.orderId === o.id) }));
}
export type OrderView = Awaited<ReturnType<typeof getOrders>>[number];

async function withItems(order: typeof orders.$inferSelect | undefined): Promise<OrderView | null> {
  if (!order) return null;
  return { ...order, items: await db().select().from(orderItems).where(eq(orderItems.orderId, order.id)) };
}

/** Scoped to the owner, so someone else's order number reads as not found. */
export async function getOrder(userId: string, number: string) {
  const [order] = await db()
    .select()
    .from(orders)
    .where(and(eq(orders.userId, userId), eq(orders.number, number)));
  return withItems(order);
}

export async function getOrderByToken(token: string) {
  const [order] = await db().select().from(orders).where(eq(orders.token, token));
  return withItems(order);
}

export type ReviewStatus = "can-review" | "not-bought" | "pending" | "reviewed";

/** A review needs an order that was paid for. */
export async function getReviewStatus(userId: string, productId: string): Promise<ReviewStatus> {
  const [mine] = await db()
    .select({ status: reviews.status })
    .from(reviews)
    .where(and(eq(reviews.userId, userId), eq(reviews.productId, productId)));
  if (mine) return mine.status === "pending" ? "pending" : "reviewed";
  const [bought] = await db()
    .select({ id: orderItems.id })
    .from(orderItems)
    .innerJoin(orders, eq(orders.id, orderItems.orderId))
    .where(
      and(
        eq(orders.userId, userId),
        eq(orderItems.productId, productId),
        ne(orders.status, "cancelled"),
        ne(orders.status, "awaiting_payment"),
      ),
    )
    .limit(1);
  return bought ? "can-review" : "not-bought";
}
