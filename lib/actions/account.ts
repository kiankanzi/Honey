"use server";

import { eq } from "drizzle-orm";
import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { currentUser, endAllSessions, endSession, safeNext, startSession } from "@/lib/auth";
import { db, isReadOnly, READ_ONLY_MESSAGE, users } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/password";
import { clientIp, withinLimit } from "@/lib/rate-limit";
import {
  addressSchema,
  fieldErrors,
  formValues,
  profileSchema,
  registerSchema,
  signInSchema,
  type FormState,
} from "@/lib/validation";

const CHECK = "Check the fields marked below.";
const SLOW_DOWN = "Too many attempts. Wait 15 minutes, then try again.";
const EXPIRED = "You've been signed out. Sign in again to save this.";

export async function register(_: FormState, data: FormData): Promise<FormState> {
  const at = Date.now();
  // Passwords are never sent back to the page.
  const values = formValues(data, ["password"]);
  const parsed = registerSchema.safeParse({ ...values, password: data.get("password") });
  if (!parsed.success) return { at, values, errors: fieldErrors(parsed.error), message: CHECK };
  if (isReadOnly()) return { at, values, message: READ_ONLY_MESSAGE };
  if (!(await withinLimit(`register:${await clientIp()}`, 10, 3600)))
    return { at, values, message: "Too many accounts created from here. Try again in an hour." };

  const { name, email, password } = parsed.data;
  const [user] = await db()
    .insert(users)
    .values({ name, email, passwordHash: await hashPassword(password) })
    .onConflictDoNothing()
    .returning({ id: users.id });
  if (!user)
    return { at, values, errors: { email: "This email already has an account. Sign in instead." }, message: CHECK };

  await startSession(user.id);
  redirect(safeNext(data.get("next")));
}

export async function signIn(_: FormState, data: FormData): Promise<FormState> {
  const at = Date.now();
  const values = formValues(data, ["password"]);
  const parsed = signInSchema.safeParse({ ...values, password: data.get("password") });
  if (!parsed.success) return { at, values, errors: fieldErrors(parsed.error), message: CHECK };
  if (isReadOnly()) return { at, values, message: READ_ONLY_MESSAGE };

  const { email, password } = parsed.data;
  const ip = await clientIp();
  const [byAddress, byAccount] = [
    await withinLimit(`signin:${ip}`, 30, 900),
    await withinLimit(`signin:${ip}:${email}`, 8, 900),
  ];
  if (!byAddress || !byAccount) return { at, values, message: SLOW_DOWN };

  const [user] = await db().select().from(users).where(eq(users.email, email));
  if (!(await verifyPassword(password, user?.passwordHash ?? null)))
    return { at, values, message: "That email and password don't match. Check both and try again." };

  await startSession(user.id);
  redirect(safeNext(data.get("next"), user.role === "admin" ? "/admin" : "/account"));
}

export async function signOut() {
  await endSession();
  redirect("/");
}

export async function updateProfile(_: FormState, data: FormData): Promise<FormState> {
  const at = Date.now();
  const values = formValues(data);
  const user = await currentUser();
  if (!user) return { at, values, message: EXPIRED };
  const parsed = profileSchema.safeParse(values);
  if (!parsed.success) return { at, values, errors: fieldErrors(parsed.error), message: CHECK };
  if (isReadOnly()) return { at, values, message: READ_ONLY_MESSAGE };
  await db()
    .update(users)
    .set({ name: parsed.data.name, phone: parsed.data.phone || null })
    .where(eq(users.id, user.id));
  refresh();
  return { ok: true, at, values, message: "Details saved" };
}

export async function updateAddress(_: FormState, data: FormData): Promise<FormState> {
  const at = Date.now();
  const values = formValues(data);
  const user = await currentUser();
  if (!user) return { at, values, message: EXPIRED };
  const parsed = addressSchema.safeParse(values);
  if (!parsed.success) return { at, values, errors: fieldErrors(parsed.error), message: CHECK };
  if (isReadOnly()) return { at, values, message: READ_ONLY_MESSAGE };
  await db().update(users).set({ address: parsed.data }).where(eq(users.id, user.id));
  return { ok: true, at, values, message: "Address saved" };
}

export async function changePassword(_: FormState, data: FormData): Promise<FormState> {
  const at = Date.now();
  const user = await currentUser();
  if (!user) return { at, message: EXPIRED };
  const next = registerSchema.shape.password.safeParse(data.get("password"));
  if (!next.success) return { at, errors: { password: next.error.issues[0].message }, message: CHECK };
  if (isReadOnly()) return { at, message: READ_ONLY_MESSAGE };
  if (!(await withinLimit(`password:${user.id}`, 8, 900))) return { at, message: SLOW_DOWN };
  const [row] = await db().select({ hash: users.passwordHash }).from(users).where(eq(users.id, user.id));
  if (!(await verifyPassword(String(data.get("current") ?? ""), row.hash)))
    return { at, errors: { current: "That isn't your current password" }, message: CHECK };
  await db()
    .update(users)
    .set({ passwordHash: await hashPassword(next.data) })
    .where(eq(users.id, user.id));
  await endAllSessions(user.id);
  await startSession(user.id);
  return { ok: true, at, message: "Password changed. Other devices have been signed out." };
}
