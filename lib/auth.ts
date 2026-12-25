import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cache } from "react";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { and, eq, gt, lt } from "drizzle-orm";
import { db, sessions, users } from "./db";
import { localPath, type Lang } from "./i18n";
import { SIGNED_IN_COOKIE } from "./signed-in-cookie";

const COOKIE = "hiven_session";
const DAYS = 30;

const digest = (token: string) => createHash("sha256").update(token).digest("hex");

export type SessionUser = Pick<
  typeof users.$inferSelect,
  "id" | "email" | "name" | "phone" | "role" | "address" | "createdAt"
>;

export const currentUser = cache(async (): Promise<SessionUser | null> => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  // The expiry check reads the clock, so it has to wait for a real request.
  await connection();
  const [row] = await db()
    .select({
      id: users.id,
      email: users.email,
      name: users.name,
      phone: users.phone,
      role: users.role,
      address: users.address,
      createdAt: users.createdAt,
    })
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId))
    .where(and(eq(sessions.id, digest(token)), gt(sessions.expiresAt, new Date())))
    .limit(1);
  return row ?? null;
});

export async function requireUser(lang: Lang, next = "/account") {
  const user = await currentUser();
  if (!user) redirect(`${localPath(lang, "/sign-in")}?next=${encodeURIComponent(localPath(lang, next))}`);
  return user;
}

/** Called by every admin page and every admin action, not only by the layout. */
export async function requireAdmin(lang: Lang = "fa") {
  const user = await currentUser();
  if (!user) redirect(`${localPath(lang, "/sign-in")}?next=${localPath(lang, "/admin")}`);
  if (user.role !== "admin") notFound();
  return user;
}

/** Where someone lands after signing in, if they weren't on their way somewhere. */
export const landing = (lang: Lang, role: SessionUser["role"]) => localPath(lang, role === "admin" ? "/admin" : "/account");

export async function startSession(userId: string) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + DAYS * 86_400_000);
  await db().delete(sessions).where(lt(sessions.expiresAt, new Date()));
  await db().insert(sessions).values({ id: digest(token), userId, expiresAt });
  const jar = await cookies();
  const shared = {
    sameSite: "lax" as const,
    path: "/",
    expires: expiresAt,
    secure: process.env.NODE_ENV === "production",
  };
  jar.set(COOKIE, token, { ...shared, httpOnly: true });
  // Carries no identity. It only tells the browser that asking for a saved wishlist is worthwhile.
  jar.set(SIGNED_IN_COOKIE, "1", shared);
}

export async function endSession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await db().delete(sessions).where(eq(sessions.id, digest(token)));
  jar.delete(COOKIE);
  jar.delete(SIGNED_IN_COOKIE);
}

/** Signs out every other device, for example after a password change. */
export async function endAllSessions(userId: string) {
  await db().delete(sessions).where(eq(sessions.userId, userId));
}

/** Only ever send people to a path on this site. */
export const safeNext = (value: unknown, fallback = "/account") =>
  typeof value === "string" && /^\/(?![/\\])[^\s]*$/.test(value) ? value : fallback;
