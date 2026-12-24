"use server";

import { currentUser } from "@/lib/auth";
import { getReviewStatus } from "@/lib/data/account";
import { db, isReadOnly, READ_ONLY_MESSAGE, reviews } from "@/lib/db";
import { fieldErrors, formValues, reviewSchema, type FormState } from "@/lib/validation";

export async function submitReview(_: FormState, data: FormData): Promise<FormState> {
  const at = Date.now();
  const values = formValues(data);
  const user = await currentUser();
  if (!user) return { at, values, message: "Sign in again to send your review." };
  const parsed = reviewSchema.safeParse({ ...values, rating: values.rating ?? 0 });
  if (!parsed.success) return { at, values, errors: fieldErrors(parsed.error), message: "Check the fields marked below." };
  if (isReadOnly()) return { at, values, message: READ_ONLY_MESSAGE };
  const productId = values.productId ?? "";
  if ((await getReviewStatus(user.id, productId)) !== "can-review")
    return { at, values, message: "You can review a product once, after you've bought it." };
  await db().insert(reviews).values({ ...parsed.data, productId, userId: user.id });
  return { ok: true, at, message: "Thank you. We read each review before it goes up, usually within a day or two." };
}
