import "server-only";
import { headers } from "next/headers";
import { lt, sql } from "drizzle-orm";
import { db, rateLimits } from "./db";

/** Counts one attempt and says whether it is still within the limit. */
export async function withinLimit(key: string, limit: number, windowSeconds: number) {
  const now = Math.floor(Date.now() / 1000);
  await db().delete(rateLimits).where(lt(rateLimits.resetAt, new Date(now * 1000)));
  const [row] = await db()
    .insert(rateLimits)
    .values({ key, count: 1, resetAt: new Date((now + windowSeconds) * 1000) })
    .onConflictDoUpdate({
      target: rateLimits.key,
      set: { count: sql`${rateLimits.count} + 1` },
    })
    .returning({ count: rateLimits.count });
  return row.count <= limit;
}

export async function clientIp() {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0].trim() || h.get("x-real-ip") || "local";
}
