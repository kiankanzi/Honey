import { z } from "zod";
import { MAX_PER_LINE, shipsTo } from "./site";

const text = (label: string, max = 120) =>
  z.string().trim().min(1, `Enter ${label}`).max(max, `Keep this under ${max} characters`);
export const email = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, "Enter your email address")
  .pipe(z.email("That doesn't look like an email address"));
const phone = z
  .string()
  .trim()
  .max(30)
  .refine((v) => v === "" || /^[+()\d\s.-]{7,}$/.test(v), "Use digits, spaces and + only");

export const addressSchema = z.object({
  line1: text("your street address"),
  line2: z.string().trim().max(120).default(""),
  city: text("your city", 80),
  region: text("your state", 80),
  postcode: z.string().trim().regex(/^\d{5}(-\d{4})?$/, "Enter a 5-digit ZIP code"),
  country: z.enum(shipsTo, "We don't ship there yet"),
});

export const checkoutSchema = addressSchema.extend({
  email,
  name: text("your full name", 100),
  phone,
  note: z.string().trim().max(500, "Keep the note under 500 characters").default(""),
  shipping: z.enum(["standard", "express"], "Choose a delivery option"),
});

export const cartLinesSchema = z
  .array(
    z.object({
      variantId: z.string().min(1).max(64),
      qty: z.number().int().min(1).max(MAX_PER_LINE),
    }),
  )
  .max(50);

export const contactSchema = z.object({
  name: text("your name", 100),
  email,
  topic: z.enum(["An order", "A product", "Wholesale", "Something else"], "Choose a topic"),
  body: z
    .string()
    .trim()
    .min(10, "Write at least a sentence so we can help")
    .max(3000, "Keep this under 3,000 characters"),
});

export const registerSchema = z.object({
  name: text("your name", 100),
  email,
  password: z
    .string()
    .min(10, "Use at least 10 characters")
    .max(200, "Use 200 characters or fewer"),
});

export const signInSchema = z.object({
  email,
  password: z.string().min(1, "Enter your password").max(200),
});

export const profileSchema = z.object({ name: text("your name", 100), phone });

export const reviewSchema = z.object({
  rating: z.coerce.number().int().min(1, "Choose a rating").max(5),
  title: text("a short title", 80),
  body: z
    .string()
    .trim()
    .min(10, "Write at least a sentence")
    .max(1500, "Keep this under 1,500 characters"),
});

/* ---------- form plumbing ---------- */

export type FormState = {
  ok?: boolean;
  message?: string;
  errors?: Record<string, string>;
  /** What was typed, so a rejected form keeps its values. */
  values?: Record<string, string>;
  /** Changes on every submit, so the same message can be announced twice. */
  at?: number;
};

export function fieldErrors(error: z.ZodError) {
  const out: Record<string, string> = {};
  for (const issue of error.issues) out[issue.path.join(".")] ??= issue.message;
  return out;
}

export function formValues(data: FormData, omit: string[] = []) {
  const out: Record<string, string> = {};
  for (const [k, v] of data.entries())
    if (typeof v === "string" && !k.startsWith("$") && !omit.includes(k)) out[k] = v;
  return out;
}
