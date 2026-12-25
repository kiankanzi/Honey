import { z } from "zod";
import { latinDigits } from "./i18n";
import { MAX_PER_LINE } from "./site";
import { provinces } from "./iran";

/** The messages are keys from lib/messages.ts. */
const text = (key: string, max = 120) => z.string().trim().min(1, key).max(max, `too-long|${max}`);
export const email = z.string().trim().toLowerCase().min(1, "need.email").pipe(z.email("bad.email"));

/** ۰۹۱۲…, +98 912…, 0098912… and 912… all become 09121234567. */
export const mobileDigits = (v: string) =>
  latinDigits(v)
    .replace(/[^\d+]/g, "")
    .replace(/^(\+|00)98/, "0")
    .replace(/^9(?=\d{9}$)/, "09");
const isMobile = (v: string) => /^09\d{9}$/.test(v);
const mobile = z.string().trim().min(1, "need.mobile").max(30, "bad.mobile").transform(mobileDigits).refine(isMobile, "bad.mobile");
const mobileOptional = z.string().trim().max(30, "bad.mobile").transform(mobileDigits).refine((v) => v === "" || isMobile(v), "bad.mobile");

export const addressSchema = z.object({
  region: z.string().refine((v) => provinces.some((p) => p.fa === v), "need.region"),
  city: text("need.city", 80),
  line1: text("need.line1", 200),
  line2: z.string().trim().max(120, "too-long|120").default(""),
  postcode: z
    .string()
    .transform((v) => latinDigits(v).replace(/[\s-]/g, ""))
    .refine((v) => /^\d{10}$/.test(v), "bad.postcode"),
  country: z.literal("Iran").default("Iran"),
});

export const checkoutSchema = addressSchema.extend({
  email,
  name: text("need.name", 100),
  phone: mobile,
  note: z.string().trim().max(500, "too-long|500").default(""),
  shipping: z.enum(["standard", "express"], "need.shipping"),
});

export const cartLinesSchema = z
  .array(
    z.object({
      variantId: z.string().min(1).max(64),
      qty: z.number().int().min(1).max(MAX_PER_LINE),
    }),
  )
  .max(50);

/** Stored in English, whichever language the message came in. */
export const topics = ["An order", "A product", "Wholesale", "Something else"] as const;

export const contactSchema = z.object({
  name: text("need.name", 100),
  email,
  topic: z.enum(topics, "need.topic"),
  body: z.string().trim().min(10, "need.sentence").max(3000, "too-long|3000"),
});

export const registerSchema = z.object({
  name: text("need.name", 100),
  email,
  password: z.string().min(10, "short.password").max(200, "too-long|200"),
});

export const signInSchema = z.object({
  email,
  password: z.string().min(1, "need.password").max(200, "too-long|200"),
});

export const profileSchema = z.object({ name: text("need.name", 100), phone: mobileOptional });

export const reviewSchema = z.object({
  rating: z.coerce.number().int().min(1, "need.rating").max(5),
  title: text("need.title", 80),
  body: z.string().trim().min(10, "need.sentence").max(1500, "too-long|1500"),
});

/* ---------- form plumbing ---------- */

export type FormState = {
  ok?: boolean;
  /** A key from lib/messages.ts, like every value in `errors`. */
  message?: string;
  errors?: Record<string, string>;
  /** What was typed, so a rejected form keeps its values. */
  values?: Record<string, string>;
  /** All went well, and this is the page to go on to. See lib/go-on.ts. */
  go?: string;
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
    // Browsers send line breaks as \r\n, whatever was in the field.
    if (typeof v === "string" && !k.startsWith("$") && !omit.includes(k)) out[k] = v.replace(/\r\n/g, "\n");
  return out;
}

/** The hidden field that says which language to go on in. */
export const formLang = (data: FormData) => (data.get("lang") === "en" ? "en" : "fa");
