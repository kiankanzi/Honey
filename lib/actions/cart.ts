"use server";

import { randomBytes, randomInt } from "node:crypto";
import { and, eq, gte, inArray, sql } from "drizzle-orm";
import { currentUser } from "@/lib/auth";
import type { CartLine } from "@/lib/cart";
import { getSettings } from "@/lib/data/catalog";
import { changed } from "@/lib/data/changed";
import { db, isReadOnly, orderItems, orders, products, READ_ONLY_MESSAGE, users, variants } from "@/lib/db";
import { clientIp, withinLimit } from "@/lib/rate-limit";
import { shippingOptions } from "@/lib/settings";
import { cartLinesSchema, checkoutSchema, fieldErrors, formValues, type FormState } from "@/lib/validation";

type Wanted = { variantId: string; qty: number };

/** Prices, names and stock always come from the database, never from the browser. */
async function price(wanted: Wanted[]): Promise<CartLine[]> {
  if (!wanted.length) return [];
  const rows = await db()
    .select({ variant: variants, product: products })
    .from(variants)
    .innerJoin(products, eq(products.id, variants.productId))
    .where(and(inArray(variants.id, wanted.map((w) => w.variantId)), eq(products.status, "active")));
  return wanted.flatMap((w) => {
    const row = rows.find((r) => r.variant.id === w.variantId);
    if (!row) return [];
    return {
      variantId: w.variantId,
      slug: row.product.slug,
      name: row.product.name,
      label: row.variant.label,
      priceCents: row.variant.priceCents,
      image: row.product.images[0]?.src ?? "",
      stock: Math.max(0, row.variant.stock),
      qty: w.qty,
    };
  });
}

export type CartCheck = { lines: CartLine[]; notes: string[] };

/** Brings a saved cart up to date and explains anything that changed. */
export async function refreshCart(saved: (Wanted & { name: string; priceCents: number })[]): Promise<CartCheck | null> {
  const parsed = cartLinesSchema.safeParse(saved?.map?.(({ variantId, qty }) => ({ variantId, qty })));
  if (!parsed.success) return null;
  const notes: string[] = [];
  const now = await price(parsed.data);
  const lines = saved.flatMap((old) => {
    const line = now.find((l) => l.variantId === old.variantId);
    if (!line || line.stock === 0) {
      notes.push(`${String(old.name).slice(0, 100)} has sold out, so we took it out of your cart.`);
      return [];
    }
    if (line.stock < line.qty) {
      notes.push(`Only ${line.stock} of ${line.name}, ${line.label}, left. We changed the quantity.`);
      line.qty = line.stock;
    }
    if (line.priceCents !== old.priceCents) notes.push(`The price of ${line.name}, ${line.label}, has changed.`);
    return line;
  });
  return { lines, notes };
}

export type CheckoutState = FormState & { token?: string; stale?: boolean };

class OutOfStock extends Error {}

const LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const orderNumber = () => `HV-${Array.from({ length: 7 }, () => LETTERS[randomInt(LETTERS.length)]).join("")}`;

/**
 * Creates an order that is waiting for payment. No payment provider is connected, so nothing is
 * charged and nothing is ever marked as paid here. See "Taking payments" in the README.
 */
export async function placeOrder(_: CheckoutState, data: FormData): Promise<CheckoutState> {
  const at = Date.now();
  const values = formValues(data, ["cart", "expected"]);

  const parsed = checkoutSchema.safeParse(values);
  if (!parsed.success)
    return { at, values, errors: fieldErrors(parsed.error), message: "Check the fields marked below." };

  let cart: unknown;
  try {
    cart = JSON.parse(String(data.get("cart")));
  } catch {}
  const wanted = cartLinesSchema.safeParse(cart);
  if (!wanted.success || !wanted.data.length) return { at, values, stale: true, message: "Your cart is empty." };

  if (isReadOnly()) return { at, values, message: READ_ONLY_MESSAGE };
  if (!(await withinLimit(`order:${await clientIp()}`, 10, 3600)))
    return { at, values, message: "That's a lot of orders in a short time. Try again in an hour." };

  const [lines, settings, user] = await Promise.all([price(wanted.data), getSettings(), currentUser()]);
  const subtotalCents = lines.reduce((sum, l) => sum + l.priceCents * l.qty, 0);
  const shipping = shippingOptions(settings, subtotalCents).find((o) => o.id === parsed.data.shipping)!;
  const totalCents = subtotalCents + shipping.cents;

  if (lines.length !== wanted.data.length || totalCents !== Number(data.get("expected")))
    return {
      at,
      values,
      stale: true,
      message: "Something in your cart changed while you were checking out. Look over the summary, then try again.",
    };

  const { email, name, phone, note, shipping: shippingMethod, ...address } = parsed.data;
  const token = randomBytes(24).toString("base64url");
  try {
    await db().transaction(async (tx) => {
      for (const l of lines) {
        const taken = await tx
          .update(variants)
          .set({ stock: sql`${variants.stock} - ${l.qty}` })
          .where(and(eq(variants.id, l.variantId), gte(variants.stock, l.qty)));
        if (taken.rowsAffected !== 1) throw new OutOfStock();
      }
      const [order] = await tx
        .insert(orders)
        .values({
          number: orderNumber(),
          token,
          userId: user?.id,
          email,
          name,
          phone: phone || null,
          address,
          note: note || null,
          shippingMethod,
          subtotalCents,
          shippingCents: shipping.cents,
          totalCents,
        })
        .returning({ id: orders.id });
      const ids = await tx
        .select({ id: variants.id, productId: variants.productId })
        .from(variants)
        .where(inArray(variants.id, lines.map((l) => l.variantId)));
      await tx.insert(orderItems).values(
        lines.map((l) => ({
          orderId: order.id,
          productId: ids.find((v) => v.id === l.variantId)!.productId,
          variantId: l.variantId,
          slug: l.slug,
          name: l.name,
          label: l.label,
          image: l.image,
          priceCents: l.priceCents,
          qty: l.qty,
        })),
      );
    });
  } catch (error) {
    if (error instanceof OutOfStock)
      return { at, values, stale: true, message: "Something in your cart just sold out. We've updated the summary." };
    throw error;
  }

  if (user && data.get("remember") === "on")
    await db().update(users).set({ address, phone: phone || null }).where(eq(users.id, user.id));
  changed("catalog");
  return { ok: true, at, token };
}
