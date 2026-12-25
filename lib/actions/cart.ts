"use server";

import { randomBytes, randomInt } from "node:crypto";
import { and, eq, gte, inArray, isNotNull, sql } from "drizzle-orm";
import { currentUser } from "@/lib/auth";
import type { CartLine } from "@/lib/cart";
import { getSettings } from "@/lib/data/catalog";
import { changed } from "@/lib/data/changed";
import { db, isReadOnly, orderItems, orders, products, READ_ONLY_MESSAGE, users, variants } from "@/lib/db";
import { sizeFa } from "@/lib/format";
import type { Both } from "@/lib/i18n";
import { clientIp, withinLimit } from "@/lib/rate-limit";
import { shippingOptions } from "@/lib/settings";
import { cartLinesSchema, checkoutSchema, fieldErrors, formLang, formValues, type FormState } from "@/lib/validation";

type Wanted = { variantId: string; qty: number };

/** Prices, names and stock always come from the database, never from the browser. */
async function price(wanted: Wanted[]): Promise<CartLine[]> {
  if (!wanted.length) return [];
  const rows = await db()
    .select({ variant: variants, product: products })
    .from(variants)
    .innerJoin(products, eq(products.id, variants.productId))
    .where(and(inArray(variants.id, wanted.map((w) => w.variantId)), eq(products.status, "active"), isNotNull(variants.priceToman)));
  return wanted.flatMap((w) => {
    const row = rows.find((r) => r.variant.id === w.variantId);
    if (!row?.variant.priceToman) return [];
    const { product: p, variant: v } = row;
    return {
      variantId: w.variantId,
      slug: p.slug,
      name: { fa: p.fa?.name || p.name, en: p.name || p.fa?.name || "" },
      label: { fa: v.labelFa || sizeFa(v.label) || v.label, en: v.label },
      price: v.priceToman!,
      image: p.images[0]?.src ?? "",
      stock: Math.max(0, v.stock),
      qty: w.qty,
    };
  });
}

/** What changed since the cart was last looked at. The page puts it into words. */
export type CartNote = { kind: "gone" | "fewer" | "price"; name: Both; label: Both; left?: number };
export type CartCheck = { lines: CartLine[]; notes: CartNote[] };

/** Brings a saved cart up to date and explains anything that changed. */
export async function refreshCart(saved: (Wanted & Pick<CartLine, "name" | "label" | "price">)[]): Promise<CartCheck | null> {
  const parsed = cartLinesSchema.safeParse(saved?.map?.(({ variantId, qty }) => ({ variantId, qty })));
  if (!parsed.success) return null;
  const notes: CartNote[] = [];
  const now = await price(parsed.data);
  const lines = saved.flatMap((old) => {
    const line = now.find((l) => l.variantId === old.variantId);
    if (!line || line.stock === 0) {
      notes.push({ kind: "gone", name: line?.name ?? old.name, label: line?.label ?? old.label });
      return [];
    }
    const { name, label } = line;
    if (line.stock < line.qty) {
      notes.push({ kind: "fewer", name, label, left: line.stock });
      line.qty = line.stock;
    }
    if (line.price !== old.price) notes.push({ kind: "price", name, label });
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
  const values = formValues(data, ["cart", "expected", "lang"]);

  const parsed = checkoutSchema.safeParse(values);
  if (!parsed.success)
    return { at, values, errors: fieldErrors(parsed.error), message: "check" };

  let cart: unknown;
  try {
    cart = JSON.parse(String(data.get("cart")));
  } catch {}
  const wanted = cartLinesSchema.safeParse(cart);
  if (!wanted.success || !wanted.data.length) return { at, values, stale: true, message: "cart.empty" };

  if (isReadOnly()) return { at, values, message: READ_ONLY_MESSAGE };
  if (!(await withinLimit(`order:${await clientIp()}`, 10, 3600)))
    return { at, values, message: "slow.orders" };

  const [lines, settings, user] = await Promise.all([price(wanted.data), getSettings(), currentUser()]);
  const subtotal = lines.reduce((sum, l) => sum + l.price * l.qty, 0);
  const shipping = shippingOptions(settings, subtotal).find((o) => o.id === parsed.data.shipping)!;
  const total = subtotal + shipping.cost;
  const lang = formLang(data);

  if (lines.length !== wanted.data.length || total !== Number(data.get("expected")))
    return {
      at,
      values,
      stale: true,
      message: "cart.changed",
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
          phone,
          address,
          note: note || null,
          shippingMethod,
          currency: "IRT",
          subtotal,
          shipping: shipping.cost,
          total,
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
          // As the customer saw it when they ordered.
          name: l.name[lang],
          label: l.label[lang],
          image: l.image,
          price: l.price,
          qty: l.qty,
        })),
      );
    });
  } catch (error) {
    if (error instanceof OutOfStock)
      return { at, values, stale: true, message: "cart.sold-out" };
    throw error;
  }

  if (user && data.get("remember") === "on")
    await db().update(users).set({ address, phone }).where(eq(users.id, user.id));
  changed("catalog");
  return { ok: true, at, token };
}
