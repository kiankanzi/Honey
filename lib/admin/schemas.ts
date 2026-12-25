import { z } from "zod";
import { articleCategories, recipeCategories } from "@/lib/editorial";
import { latinDigits, type Both } from "@/lib/i18n";
import type { IngredientGroup } from "@/lib/types";
import { readDay } from "./dates";
import { sizeLabels } from "./sizes";

/*
 * The messages are keys from lib/messages.ts, like in lib/validation.ts.
 *
 * Persian comes first and is required: its fields end in "Fa" and are kept together in the `fa`
 * column. English is optional. The columns that can't be empty then hold the Persian text, so the
 * English pages have something to show, and the form shows such a field as empty again (see `own` in ./fields).
 */
const need = (max = 120) => z.string().trim().min(1, "admin.need").max(max, `too-long|${max}`);
const maybe = (max = 120) => z.string().trim().max(max, `too-long|${max}`);
const slug = maybe(80).regex(/^([a-z0-9]+(-[a-z0-9]+)*)?$/, "admin.slug");
const on = z.literal("on").optional().transform(Boolean);

const plain = (v: string) => latinDigits(v).replace(/[,٬،\s]/g, "");
const whole = (max: number) =>
  z
    .string()
    .transform(plain)
    .refine((v) => /^\d{1,9}$/.test(v) && Number(v) <= max, `admin.whole|${max}`)
    .transform(Number);

export const imagePath = z.string().regex(/^\/(images|media)\/(?:[\w-]+\/)?[\w.-]+$/, "admin.image.path");

/** Parses a hidden field that holds JSON. */
const json = <T extends z.ZodType>(schema: T) =>
  z
    .string()
    .transform((s, ctx) => {
      try {
        return JSON.parse(s) as unknown;
      } catch {
        ctx.addIssue({ code: "custom", message: "admin.unreadable" });
        return z.NEVER;
      }
    })
    .pipe(schema);

const lines = (text: string) =>
  text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

const list = z.string().transform(lines);
const specs = z.string().transform((text, ctx) =>
  text.split("\n").flatMap((l, i) => {
    if (!l.trim()) return [];
    const at = l.indexOf(":");
    if (at < 1) ctx.addIssue({ code: "custom", message: `admin.spec|${i + 1}` });
    return [{ label: l.slice(0, at).trim(), value: l.slice(at + 1).trim() }];
  }),
);
const ingredients = z.string().transform((text) => {
  const groups: IngredientGroup[] = [];
  for (const l of lines(text)) {
    if (l.endsWith(":")) groups.push({ title: l.slice(0, -1).trim(), items: [] });
    else {
      if (!groups.length) groups.push({ title: "", items: [] });
      groups.at(-1)!.items.push(l);
    }
  }
  return groups.filter((g) => g.items.length);
});

/** Categories are kept in English. The known ones can be typed in either language, others stay as they are. */
const category = (known: Record<string, Both>) =>
  need(40).transform((v) => Object.keys(known).find((id) => id === v || known[id].fa === v || known[id].en === v) ?? v);

/* ---------- products ---------- */

const image = z
  .object({
    src: imagePath,
    fa: z.string().trim().min(1, "admin.images.alt").max(200, "too-long|200"),
    en: maybe(200),
  })
  .transform((i) => ({ src: i.src, fa: i.fa, alt: i.en || i.fa }));

const size = z
  .object({
    id: z.string().optional(),
    fa: maybe(40),
    en: maybe(40),
    sku: z.string().trim().min(1, "admin.size.sku").max(40, "too-long|40"),
    /** Whole toman. Empty for a size that isn't sold yet. */
    price: z
      .string()
      .transform(plain)
      .refine((v) => v === "" || (/^\d{1,9}$/.test(v) && Number(v) > 0), "admin.price")
      .transform((v) => (v === "" ? null : Number(v))),
    stock: z
      .string()
      .transform(plain)
      .refine((v) => /^\d{1,6}$/.test(v) && Number(v) <= 100000, "admin.size.stock")
      .transform(Number),
    /** Stock when the form was opened. */
    was: z.number().optional(),
  })
  .refine((s) => s.fa || s.en, "admin.size.label")
  .transform(({ fa, en, ...s }) => ({ ...s, ...sizeLabels(fa, en) }));

export const productSchema = z
  .object({
    nameFa: need(80),
    summaryFa: need(160),
    descriptionFa: need(5000),
    tastingFa: maybe(200),
    originFa: maybe(1000),
    storageFa: maybe(1000),
    specsFa: specs,
    contentsFa: list,
    name: maybe(80),
    summary: maybe(160),
    description: maybe(5000),
    tasting: maybe(200),
    origin: maybe(1000),
    storage: maybe(1000),
    specs,
    contents: list,
    slug,
    categoryId: z.string("admin.choose").min(1, "admin.choose"),
    pfund: z
      .string()
      .transform(plain)
      .refine((v) => v === "" || (/^\d{1,3}$/.test(v) && Number(v) <= 140), "admin.pfund")
      .transform((v) => (v === "" ? null : Number(v))),
    images: json(z.array(image).min(1, "admin.images.need").max(8, "admin.images.many|8")),
    variants: json(
      z
        .array(size)
        .min(1, "admin.size.need")
        .max(12, "admin.size.many|12")
        .refine((v) => new Set(v.map((x) => x.sku.toLowerCase())).size === v.length, "admin.size.twice"),
    ),
    status: z.enum(["active", "draft"], "admin.choose"),
    rank: whole(9999),
    isSeasonal: on,
    isSample: on,
  })
  .refine((p) => p.status !== "active" || p.variants.some((v) => v.price), { path: ["variants"], message: "admin.size.price" })
  .transform(({ variants, images, nameFa, summaryFa, descriptionFa, tastingFa, originFa, storageFa, specsFa, contentsFa, ...p }) => ({
    sizes: variants,
    row: {
      ...p,
      name: p.name || nameFa,
      summary: p.summary || summaryFa,
      description: p.description || descriptionFa,
      tasting: p.tasting || null,
      images: images.map(({ src, alt }) => ({ src, alt })),
      fa: {
        name: nameFa,
        summary: summaryFa,
        description: descriptionFa,
        tasting: tastingFa,
        origin: originFa,
        storage: storageFa,
        specs: specsFa,
        contents: contentsFa,
        alts: images.map((i) => i.fa),
      },
    },
  }));

export const categorySchema = z
  .object({ nameFa: need(60), descriptionFa: maybe(300), name: maybe(60), description: maybe(300), slug, position: whole(999) })
  .transform(({ nameFa, descriptionFa, ...c }) => ({ ...c, name: c.name || nameFa, fa: { name: nameFa, description: descriptionFa } }));

/* ---------- journal and recipes ---------- */

const cover = {
  coverSrc: z.string().min(1, { error: "admin.cover", abort: true }).pipe(imagePath),
  coverAltFa: need(200),
  coverAlt: maybe(200),
};

export const articleSchema = z
  .object({
    titleFa: need(120),
    excerptFa: need(300),
    bodyFa: need(40000),
    title: maybe(120),
    excerpt: maybe(300),
    body: maybe(40000),
    slug,
    category: category(articleCategories),
    publishedAt: z.string().transform((v, ctx) => {
      const day = readDay(v);
      if (day) return day;
      ctx.addIssue({ code: "custom", message: "admin.date" });
      return z.NEVER;
    }),
    ...cover,
    status: z.enum(["published", "draft"], "admin.choose"),
    featured: on,
    isSample: on,
  })
  .transform(({ titleFa, excerptFa, bodyFa, coverSrc, coverAltFa, coverAlt, ...a }) => ({
    ...a,
    title: a.title || titleFa,
    excerpt: a.excerpt || excerptFa,
    body: a.body || bodyFa,
    cover: { src: coverSrc, alt: coverAlt || coverAltFa },
    fa: { title: titleFa, excerpt: excerptFa, body: bodyFa, alt: coverAltFa },
  }));

export const recipeSchema = z
  .object({
    titleFa: need(120),
    excerptFa: need(300),
    servesFa: need(60),
    ingredientsFa: ingredients.refine((g) => g.length > 0, "admin.ingredients"),
    stepsFa: list.refine((s) => s.length > 0, "admin.steps"),
    noteFa: maybe(1000),
    title: maybe(120),
    excerpt: maybe(300),
    serves: maybe(60),
    ingredients,
    steps: list,
    note: maybe(1000),
    slug,
    category: category(recipeCategories),
    difficulty: z.enum(["Easy", "Medium", "Involved"], "admin.choose"),
    prepMinutes: whole(2880),
    cookMinutes: whole(2880),
    productSlug: z.string().transform((v) => (v && v !== "none" ? v : null)),
    ...cover,
    status: z.enum(["published", "draft"], "admin.choose"),
    featured: on,
    isSample: on,
  })
  .transform(({ titleFa, excerptFa, servesFa, ingredientsFa, stepsFa, noteFa, coverSrc, coverAltFa, coverAlt, ...r }) => ({
    ...r,
    title: r.title || titleFa,
    excerpt: r.excerpt || excerptFa,
    serves: r.serves || servesFa,
    ingredients: r.ingredients.length ? r.ingredients : ingredientsFa,
    steps: r.steps.length ? r.steps : stepsFa,
    note: r.note || null,
    cover: { src: coverSrc, alt: coverAlt || coverAltFa },
    fa: { title: titleFa, excerpt: excerptFa, serves: servesFa, ingredients: ingredientsFa, steps: stepsFa, note: noteFa, alt: coverAltFa },
  }));
