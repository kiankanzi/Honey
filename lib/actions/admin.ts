"use server";

import { and, eq, gte, ne, notInArray, sql } from "drizzle-orm";
import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import type { z } from "zod";
import { articleSchema, categorySchema, productSchema, recipeSchema } from "@/lib/admin/schemas";
import { requireAdmin } from "@/lib/auth";
import {
  articles,
  categories,
  db,
  isReadOnly,
  messages,
  orderItems,
  orders,
  orderStatuses,
  products,
  READ_ONLY_MESSAGE,
  recipes,
  reviews,
  settings,
  subscribers,
  variants,
  wishlist,
  type OrderStatus,
} from "@/lib/db";
import { changed } from "@/lib/data/changed";
import { slugify } from "@/lib/format";
import { settingsSchema, type Settings } from "@/lib/settings";
import { fieldErrors, formValues, type FormState } from "@/lib/validation";

const CHECK = "Check the fields marked below.";
export type Result = { ok: boolean; message: string };
const saved = (message: string): Result => ({ ok: true, message });
const failed = (message: string): Result => ({ ok: false, message });

/** Every action starts here. Being able to see the page is never enough. */
async function open(): Promise<Result | null> {
  await requireAdmin();
  return isReadOnly() ? failed(READ_ONLY_MESSAGE) : null;
}

/** Nested problems, such as one size's price, show on the field that holds the whole list. */
function topErrors(error: z.ZodError) {
  const out: Record<string, string> = {};
  for (const i of error.issues) out[String(i.path[0])] ??= i.message;
  return out;
}

const taken = (error: unknown) => /UNIQUE constraint/i.test(`${error} ${(error as { cause?: unknown })?.cause ?? ""}`);

/* ---------- products ---------- */

export async function saveProduct(id: string | null, _: FormState, data: FormData): Promise<FormState> {
  const at = Date.now();
  const values = formValues(data);
  const blocked = await open();
  if (blocked) return { at, values, message: blocked.message };
  const parsed = productSchema.safeParse(values);
  if (!parsed.success) return { at, values, errors: topErrors(parsed.error), message: CHECK };

  const { variants: sizes, ...fields } = parsed.data;
  const slug = fields.slug || slugify(fields.name);
  const [clash] = await db()
    .select({ id: products.id })
    .from(products)
    .where(and(eq(products.slug, slug), ne(products.id, id ?? "")));
  if (clash) return { at, values, errors: { slug: "Another product already uses this address" }, message: CHECK };

  try {
    await db().transaction(async (tx) => {
      const row = { ...fields, slug, updatedAt: new Date() };
      let productId = id;
      if (productId) {
        const done = await tx.update(products).set(row).where(eq(products.id, productId)).returning({ id: products.id });
        if (!done.length) throw new Error("This product no longer exists");
      } else {
        [{ id: productId }] = await tx.insert(products).values(row).returning({ id: products.id });
      }
      const own = (await tx.select({ id: variants.id }).from(variants).where(eq(variants.productId, productId))).map((v) => v.id);
      const kept = sizes.flatMap((s) => (s.id && own.includes(s.id) ? [s.id] : []));
      await tx.delete(variants).where(and(eq(variants.productId, productId), notInArray(variants.id, kept)));
      for (const [position, s] of sizes.entries()) {
        const size = { label: s.label, sku: s.sku, priceCents: Math.round(s.price * 100), position };
        // Stock is only written if it was edited, so a sale made in the meantime isn't undone.
        if (s.id && kept.includes(s.id))
          await tx
            .update(variants)
            .set(s.stock === s.was ? size : { ...size, stock: s.stock })
            .where(eq(variants.id, s.id));
        else await tx.insert(variants).values({ ...size, stock: s.stock, productId });
      }
    });
  } catch (error) {
    if (taken(error)) return { at, values, errors: { variants: "One of these SKUs belongs to another product" }, message: CHECK };
    throw error;
  }
  changed("catalog");
  redirect(`/admin/products?saved=${Date.now()}`);
}

export async function deleteProduct(id: string): Promise<Result> {
  const blocked = await open();
  if (blocked) return blocked;
  // Past orders keep their own copy of the name, price and image.
  await db().transaction(async (tx) => {
    await tx.delete(variants).where(eq(variants.productId, id));
    await tx.delete(wishlist).where(eq(wishlist.productId, id));
    await tx.delete(reviews).where(eq(reviews.productId, id));
    await tx.delete(products).where(eq(products.id, id));
  });
  changed("catalog");
  refresh();
  return saved("Product deleted");
}

export async function saveStock(_: FormState, data: FormData): Promise<FormState> {
  const at = Date.now();
  const blocked = await open();
  if (blocked) return { at, message: blocked.message };
  const changes: { id: string; stock: number }[] = [];
  for (const [key, value] of data.entries()) {
    if (!key.startsWith("stock:")) continue;
    const id = key.slice(6);
    // Only what was edited is written, so sales made while this page was open aren't undone.
    if (value === data.get(`was:${id}`)) continue;
    const stock = Number(value);
    if (value === "" || !Number.isInteger(stock) || stock < 0 || stock > 100000)
      return { at, values: formValues(data), errors: { [key]: "Enter a whole number, 0 or more" }, message: CHECK };
    changes.push({ id, stock });
  }
  if (!changes.length) return { at, ok: true, message: "Nothing had changed" };
  await db().transaction(async (tx) => {
    for (const c of changes) await tx.update(variants).set({ stock: c.stock }).where(eq(variants.id, c.id));
  });
  changed("catalog");
  refresh();
  return { at, ok: true, message: changes.length === 1 ? "Stock saved for 1 size" : `Stock saved for ${changes.length} sizes` };
}

/* ---------- categories ---------- */

export async function saveCategory(id: string | null, _: FormState, data: FormData): Promise<FormState> {
  const at = Date.now();
  const values = formValues(data);
  const blocked = await open();
  if (blocked) return { at, values, message: blocked.message };
  const parsed = categorySchema.safeParse(values);
  if (!parsed.success) return { at, values, errors: fieldErrors(parsed.error), message: CHECK };
  const row = { ...parsed.data, slug: parsed.data.slug || slugify(parsed.data.name) };
  try {
    if (id) await db().update(categories).set(row).where(eq(categories.id, id));
    else await db().insert(categories).values(row);
  } catch (error) {
    if (taken(error)) return { at, values, errors: { slug: "Another category already uses this address" }, message: CHECK };
    throw error;
  }
  changed("catalog");
  refresh();
  return { at, ok: true, message: "Category saved" };
}

export async function deleteCategory(id: string): Promise<Result> {
  const blocked = await open();
  if (blocked) return blocked;
  const [used] = await db().select({ id: products.id }).from(products).where(eq(products.categoryId, id)).limit(1);
  if (used) return failed("Move its products to another category first");
  await db().delete(categories).where(eq(categories.id, id));
  changed("catalog");
  refresh();
  return saved("Category deleted");
}

/* ---------- orders ---------- */

class NotEnough extends Error {}

export async function setOrderStatus(id: string, status: OrderStatus): Promise<Result> {
  const blocked = await open();
  if (blocked) return blocked;
  if (!orderStatuses.includes(status)) return failed("Choose a status");
  try {
    await db().transaction(async (tx) => {
      const [order] = await tx.select().from(orders).where(eq(orders.id, id));
      if (!order || order.status === status) return;
      const items = await tx.select().from(orderItems).where(eq(orderItems.orderId, id));
      // Cancelling puts the items back on the shelf. Reopening takes them off again.
      if (status === "cancelled")
        for (const i of items)
          await tx.update(variants).set({ stock: sql`${variants.stock} + ${i.qty}` }).where(eq(variants.id, i.variantId));
      if (order.status === "cancelled")
        for (const i of items) {
          const done = await tx
            .update(variants)
            .set({ stock: sql`${variants.stock} - ${i.qty}` })
            .where(and(eq(variants.id, i.variantId), gte(variants.stock, i.qty)));
          if (done.rowsAffected !== 1) throw new NotEnough(`${i.name}, ${i.label}`);
        }
      await tx.update(orders).set({ status }).where(eq(orders.id, id));
    });
  } catch (error) {
    if (error instanceof NotEnough) return failed(`There isn't enough ${error.message}, in stock to reopen this order`);
    throw error;
  }
  changed("catalog");
  refresh();
  return saved("Order updated");
}

/* ---------- journal and recipes ---------- */

export async function saveArticle(id: string | null, _: FormState, data: FormData): Promise<FormState> {
  const at = Date.now();
  const values = formValues(data);
  const blocked = await open();
  if (blocked) return { at, values, message: blocked.message };
  const parsed = articleSchema.safeParse(values);
  if (!parsed.success) return { at, values, errors: fieldErrors(parsed.error), message: CHECK };
  const { coverSrc, coverAlt, ...rest } = parsed.data;
  const row = { ...rest, slug: rest.slug || slugify(rest.title), cover: { src: coverSrc, alt: coverAlt } };
  try {
    await db().transaction(async (tx) => {
      // One lead story at a time.
      if (row.featured) await tx.update(articles).set({ featured: false }).where(eq(articles.featured, true));
      if (id) await tx.update(articles).set(row).where(eq(articles.id, id));
      else await tx.insert(articles).values(row);
    });
  } catch (error) {
    if (taken(error)) return { at, values, errors: { slug: "Another article already uses this address" }, message: CHECK };
    throw error;
  }
  changed("articles");
  redirect(`/admin/articles?saved=${Date.now()}`);
}

export async function deleteArticle(id: string): Promise<Result> {
  const blocked = await open();
  if (blocked) return blocked;
  await db().delete(articles).where(eq(articles.id, id));
  changed("articles");
  refresh();
  return saved("Article deleted");
}

export async function saveRecipe(id: string | null, _: FormState, data: FormData): Promise<FormState> {
  const at = Date.now();
  const values = formValues(data);
  const blocked = await open();
  if (blocked) return { at, values, message: blocked.message };
  const parsed = recipeSchema.safeParse(values);
  if (!parsed.success) return { at, values, errors: fieldErrors(parsed.error), message: CHECK };
  const { coverSrc, coverAlt, ...rest } = parsed.data;
  const row = { ...rest, slug: rest.slug || slugify(rest.title), cover: { src: coverSrc, alt: coverAlt } };
  try {
    await db().transaction(async (tx) => {
      if (row.featured) await tx.update(recipes).set({ featured: false }).where(eq(recipes.featured, true));
      if (id) await tx.update(recipes).set(row).where(eq(recipes.id, id));
      else await tx.insert(recipes).values(row);
    });
  } catch (error) {
    if (taken(error)) return { at, values, errors: { slug: "Another recipe already uses this address" }, message: CHECK };
    throw error;
  }
  changed("recipes");
  redirect(`/admin/recipes?saved=${Date.now()}`);
}

export async function deleteRecipe(id: string): Promise<Result> {
  const blocked = await open();
  if (blocked) return blocked;
  await db().delete(recipes).where(eq(recipes.id, id));
  changed("recipes");
  refresh();
  return saved("Recipe deleted");
}

/* ---------- reviews, inbox, settings ---------- */

export async function setReviewStatus(id: string, status: "approved" | "rejected"): Promise<Result> {
  const blocked = await open();
  if (blocked) return blocked;
  if (status !== "approved" && status !== "rejected") return failed("Choose approve or reject");
  await db().update(reviews).set({ status }).where(eq(reviews.id, id));
  changed("catalog");
  refresh();
  return saved(status === "approved" ? "Review approved" : "Review rejected");
}

export async function setMessageStatus(id: string, status: "new" | "done"): Promise<Result> {
  const blocked = await open();
  if (blocked) return blocked;
  if (status !== "new" && status !== "done") return failed("Choose a status");
  await db().update(messages).set({ status }).where(eq(messages.id, id));
  refresh();
  return saved(status === "done" ? "Marked as done" : "Marked as new");
}

export async function deleteMessage(id: string): Promise<Result> {
  const blocked = await open();
  if (blocked) return blocked;
  await db().delete(messages).where(eq(messages.id, id));
  refresh();
  return saved("Message deleted");
}

export async function deleteSubscriber(id: string): Promise<Result> {
  const blocked = await open();
  if (blocked) return blocked;
  await db().delete(subscribers).where(eq(subscribers.id, id));
  refresh();
  return saved("Address removed");
}

export async function saveSettings(_: FormState, data: FormData): Promise<FormState> {
  const at = Date.now();
  const values = formValues(data);
  const blocked = await open();
  if (blocked) return { at, values, message: blocked.message };
  const parsed = settingsSchema.safeParse(values);
  if (!parsed.success) return { at, values, errors: fieldErrors(parsed.error), message: CHECK };
  const { standard, express, freeOver, sampleNotice, ...text } = parsed.data;
  const next: Settings = {
    ...text,
    standardCents: Math.round(standard * 100),
    expressCents: Math.round(express * 100),
    freeOverCents: Math.round(freeOver * 100),
    sampleNotice: sampleNotice === "on",
  };
  const rows = Object.entries(next).map(([key, value]) => ({ key, value: JSON.stringify(value) }));
  await db()
    .insert(settings)
    .values(rows)
    .onConflictDoUpdate({ target: settings.key, set: { value: sql`excluded.value` } });
  changed("settings");
  refresh();
  return { at, ok: true, values, message: "Settings saved" };
}
