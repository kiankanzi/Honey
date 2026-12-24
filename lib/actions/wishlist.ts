"use server";

import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { currentUser } from "@/lib/auth";
import { db, isReadOnly, products, wishlist } from "@/lib/db";

const id = z.string().min(1).max(64);

export async function syncWishlist(local: string[]): Promise<string[] | null> {
  const user = await currentUser();
  const ids = z.array(id).max(200).safeParse(local);
  if (!user || !ids.success || isReadOnly()) return null;
  const known = new Set((await db().select({ id: products.id }).from(products)).map((p) => p.id));
  const add = ids.data.filter((x) => known.has(x));
  if (add.length)
    await db()
      .insert(wishlist)
      .values(add.map((productId) => ({ userId: user.id, productId })))
      .onConflictDoNothing();
  const rows = await db().select().from(wishlist).where(eq(wishlist.userId, user.id));
  return rows.map((r) => r.productId);
}

export async function saveWish(productId: string, on: boolean) {
  const user = await currentUser();
  if (!user || isReadOnly() || !id.safeParse(productId).success) return;
  if (on) {
    const [found] = await db().select({ id: products.id }).from(products).where(eq(products.id, productId));
    if (found) await db().insert(wishlist).values({ userId: user.id, productId }).onConflictDoNothing();
  } else {
    await db()
      .delete(wishlist)
      .where(and(eq(wishlist.userId, user.id), eq(wishlist.productId, productId)));
  }
}
