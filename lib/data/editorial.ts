import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { asc, desc, eq } from "drizzle-orm";
import { articles, db, recipes } from "@/lib/db";
import { articleCategory, recipeCategory } from "@/lib/editorial";
import { digits, pick, type Lang } from "@/lib/i18n";
import { readingMinutes } from "@/lib/format";
import { fold } from "@/lib/search";
import { phase } from "./phase";

export const getArticles = (lang: Lang) => readArticles(lang, phase());

async function readArticles(lang: Lang, phase: string) {
  "use cache";
  cacheTag("articles", `articles-${phase}`);
  cacheLife("hours");
  const rows = await db()
    .select()
    .from(articles)
    .where(eq(articles.status, "published"))
    .orderBy(desc(articles.publishedAt));
  return rows.map(({ fa, ...a }) => {
    const body = pick(lang, fa?.body, a.body);
    return {
      id: a.id,
      slug: a.slug,
      title: pick(lang, fa?.title, a.title),
      excerpt: pick(lang, fa?.excerpt, a.excerpt),
      body,
      category: a.category,
      categoryName: articleCategory(lang, a.category),
      cover: { src: a.cover.src, alt: pick(lang, fa?.alt, a.cover.alt) },
      featured: a.featured,
      isSample: a.isSample,
      publishedAt: a.publishedAt.getTime(),
      readingMinutes: readingMinutes(body),
      words: fold([a.title, a.excerpt, a.category, a.body, fa?.title, fa?.excerpt, fa?.body].join(" ")),
    };
  });
}
export type ArticleView = Awaited<ReturnType<typeof getArticles>>[number];

export const getRecipes = (lang: Lang) => readRecipes(lang, phase());

async function readRecipes(lang: Lang, phase: string) {
  "use cache";
  cacheTag("recipes", `recipes-${phase}`);
  cacheLife("hours");
  const rows = await db()
    .select()
    .from(recipes)
    .where(eq(recipes.status, "published"))
    .orderBy(desc(recipes.featured), asc(recipes.createdAt), asc(recipes.title));
  return rows.map(({ fa, ...r }) => ({
    id: r.id,
    slug: r.slug,
    title: pick(lang, fa?.title, r.title),
    excerpt: pick(lang, fa?.excerpt, r.excerpt),
    category: r.category,
    categoryName: recipeCategory(lang, r.category),
    difficulty: r.difficulty,
    prepMinutes: r.prepMinutes,
    cookMinutes: r.cookMinutes,
    totalMinutes: r.prepMinutes + r.cookMinutes,
    serves: digits(lang, pick(lang, fa?.serves, r.serves)),
    ingredients: lang === "fa" ? (fa?.ingredients.length ? fa.ingredients : r.ingredients) : r.ingredients.length ? r.ingredients : (fa?.ingredients ?? []),
    steps: lang === "fa" ? (fa?.steps.length ? fa.steps : r.steps) : r.steps.length ? r.steps : (fa?.steps ?? []),
    note: pick(lang, fa?.note, r.note) || null,
    cover: { src: r.cover.src, alt: pick(lang, fa?.alt, r.cover.alt) },
    productSlug: r.productSlug,
    featured: r.featured,
    isSample: r.isSample,
    words: fold([r.title, r.excerpt, r.category, fa?.title, fa?.excerpt, ...[...r.ingredients, ...(fa?.ingredients ?? [])].flatMap((g) => g.items)].join(" ")),
  }));
}
export type RecipeView = Awaited<ReturnType<typeof getRecipes>>[number];

/** What a card shows. Whole recipes and stories are long, and a page would carry them along unseen. */
export const recipeCard = ({ id, slug, title, excerpt, cover, totalMinutes, difficulty, productSlug, category, categoryName }: RecipeView) => ({ id, slug, title, excerpt, cover, totalMinutes, difficulty, productSlug, category, categoryName });
export const articleCard = ({ id, slug, title, excerpt, cover, readingMinutes, publishedAt, category, categoryName }: ArticleView) => ({ id, slug, title, excerpt, cover, readingMinutes, publishedAt, category, categoryName });
