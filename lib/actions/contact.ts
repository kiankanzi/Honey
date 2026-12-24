"use server";

import { db, isReadOnly, messages, READ_ONLY_MESSAGE, subscribers } from "@/lib/db";
import { clientIp, withinLimit } from "@/lib/rate-limit";
import { contactSchema, email, fieldErrors, formValues, type FormState } from "@/lib/validation";

const TOO_MANY = "That's a lot of messages in a short time. Try again in an hour.";

export async function subscribe(_: FormState, data: FormData): Promise<FormState> {
  const at = Date.now();
  const values = formValues(data);
  const parsed = email.safeParse(data.get("email"));
  if (!parsed.success) {
    const message = parsed.error.issues[0].message;
    return { at, values, message, errors: { email: message } };
  }
  if (isReadOnly()) return { at, values, message: READ_ONLY_MESSAGE };
  if (!(await withinLimit(`news:${await clientIp()}`, 10, 3600))) return { at, values, message: TOO_MANY };
  await db().insert(subscribers).values({ email: parsed.data }).onConflictDoNothing();
  // The same answer whether or not the address was already on the list.
  return { ok: true, at, message: "You're on the list. We'll write when there's something worth saying." };
}

export async function sendMessage(_: FormState, data: FormData): Promise<FormState> {
  const at = Date.now();
  const values = formValues(data);
  // A field people never see. Anything in it came from a script.
  if (data.get("website")) return { ok: true, at };
  const parsed = contactSchema.safeParse(values);
  if (!parsed.success)
    return { at, values, errors: fieldErrors(parsed.error), message: "Check the fields marked below." };
  if (isReadOnly()) return { at, values, message: READ_ONLY_MESSAGE };
  if (!(await withinLimit(`contact:${await clientIp()}`, 5, 3600))) return { at, values, message: TOO_MANY };
  await db().insert(messages).values(parsed.data);
  return { ok: true, at };
}
