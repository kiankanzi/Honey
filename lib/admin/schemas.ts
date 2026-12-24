import { z } from "zod";
import type { IngredientGroup, Spec } from "@/lib/types";

const line = (what: string, max = 120) =>
  z.string().trim().min(1, `Enter ${what}`).max(max, `Keep this under ${max} characters`);
const slug = z
  .string()
  .trim()
  .max(80)
  .regex(/^([a-z0-9]+(-[a-z0-9]+)*)?$/, "Use lowercase letters, numbers and single hyphens");
const on = z.literal("on").optional().transform(Boolean);
const whole = (what: string, max: number) =>
  z.coerce.number(`Enter ${what}`).int("Use a whole number").min(0, "Enter 0 or more").max(max, `Enter ${max} or less`);

export const imagePath = z
  .string()
  .regex(/^\/(images|media)\/[\w.-]+$/, "Upload the image, or use a path like /images/name.webp");
const image = z.object({ src: imagePath, alt: z.string().trim().min(1, "Describe every image").max(200) });

/** Parses a hidden field that holds JSON. */
const json = <T extends z.ZodType>(schema: T) =>
  z
    .string()
    .transform((s, ctx) => {
      try {
        return JSON.parse(s) as unknown;
      } catch {
        ctx.addIssue({ code: "custom", message: "This field couldn't be read" });
        return z.NEVER;
      }
    })
    .pipe(schema);

const lines = (text: string) =>
  text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

/* One item per line keeps these editable in a plain text box. */
export const listText = (items: string[]) => items.join("\n");
export const specsText = (specs: Spec[]) => specs.map((s) => `${s.label}: ${s.value}`).join("\n");
export const ingredientsText = (groups: IngredientGroup[]) =>
  groups.map((g) => [g.title && `${g.title}:`, ...g.items].filter(Boolean).join("\n")).join("\n\n");

const list = z.string().transform(lines);
const specs = z.string().transform((text, ctx) =>
  lines(text).map((l) => {
    const at = l.indexOf(":");
    if (at < 1) ctx.addIssue({ code: "custom", message: `Add a colon, like "Weight: 250 g". Check "${l}"` });
    return { label: l.slice(0, at).trim(), value: l.slice(at + 1).trim() };
  }),
);
const ingredients = z
  .string()
  .transform((text) => {
    const groups: IngredientGroup[] = [];
    for (const l of lines(text)) {
      if (l.endsWith(":")) groups.push({ title: l.slice(0, -1).trim(), items: [] });
      else {
        if (!groups.length) groups.push({ title: "", items: [] });
        groups.at(-1)!.items.push(l);
      }
    }
    return groups.filter((g) => g.items.length);
  })
  .refine((g) => g.length > 0, "Add at least one ingredient");

export const productSchema = z.object({
  name: line("a name", 80),
  slug,
  summary: line("a short description", 160),
  description: line("a description", 5000),
  categoryId: z.string().min(1, "Choose a category"),
  pfund: z
    .string()
    .trim()
    .refine((v) => v === "" || (/^\d{1,3}$/.test(v) && Number(v) <= 140), "Enter 0 to 140, or leave it empty")
    .transform((v) => (v === "" ? null : Number(v))),
  tasting: z.string().trim().max(200).transform((v) => v || null),
  origin: z.string().trim().max(1000),
  storage: z.string().trim().max(1000),
  specs,
  contents: list,
  images: json(z.array(image).min(1, "Add at least one image").max(8, "Use 8 images or fewer")),
  variants: json(
    z
      .array(
        z.object({
          id: z.string().optional(),
          label: z.string().trim().min(1, "Give every size a label").max(40),
          sku: z.string().trim().min(1, "Give every size a SKU").max(40),
          price: z.coerce.number("Enter a price for every size").min(0.01, "Enter a price for every size").max(10000),
          stock: z.coerce.number("Enter stock for every size").int("Stock has to be a whole number").min(0).max(100000),
          /** Stock when the form was opened. */
          was: z.number().optional(),
        }),
      )
      .min(1, "Add at least one size")
      .max(12)
      .refine((v) => new Set(v.map((x) => x.sku.toLowerCase())).size === v.length, "Each SKU can only be used once"),
  ),
  status: z.enum(["active", "draft"]),
  rank: whole("a position", 9999),
  isSeasonal: on,
  isSample: on,
});

export const categorySchema = z.object({
  name: line("a name", 60),
  slug,
  description: z.string().trim().max(300),
  position: whole("a position", 999),
});

const cover = {
  coverSrc: imagePath.or(z.literal("").refine(() => false, "Add a cover image")),
  coverAlt: line("a description of the image", 200),
};

export const articleSchema = z.object({
  title: line("a title", 120),
  slug,
  excerpt: line("a summary", 300),
  category: line("a category", 40),
  body: line("the article", 40000),
  publishedAt: z.iso.date("Choose a date").transform((d) => new Date(`${d}T09:00:00Z`)),
  ...cover,
  status: z.enum(["published", "draft"]),
  featured: on,
  isSample: on,
});

export const recipeSchema = z.object({
  title: line("a title", 120),
  slug,
  excerpt: line("a summary", 300),
  category: line("a category", 40),
  difficulty: z.enum(["Easy", "Medium", "Involved"]),
  prepMinutes: whole("minutes", 2880),
  cookMinutes: whole("minutes", 2880),
  serves: line("how many it serves", 60),
  ingredients,
  steps: list.refine((s) => s.length > 0, "Add at least one step"),
  note: z.string().trim().max(1000).transform((v) => v || null),
  productSlug: z.string().transform((v) => (v && v !== "none" ? v : null)),
  ...cover,
  status: z.enum(["published", "draft"]),
  featured: on,
  isSample: on,
});
