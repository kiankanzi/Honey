import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { asc, desc, eq } from "drizzle-orm";
import { articles, db, recipes } from "@/lib/db";
import { readingMinutes } from "@/lib/format";
import { phase } from "./phase";

export const getArticles = () => readArticles(phase());

async function readArticles(phase: string) {
  "use cache";
  cacheTag("articles", `articles-${phase}`);
  cacheLife("hours");
  const rows = await db()
    .select()
    .from(articles)
    .where(eq(articles.status, "published"))
    .orderBy(desc(articles.publishedAt));
  return rows.map((a) => ({
    ...a,
    publishedAt: a.publishedAt.getTime(),
    createdAt: a.createdAt.getTime(),
    readingMinutes: readingMinutes(a.body),
  }));
}
export type ArticleView = Awaited<ReturnType<typeof getArticles>>[number];

export const getRecipes = () => readRecipes(phase());

async function readRecipes(phase: string) {
  "use cache";
  cacheTag("recipes", `recipes-${phase}`);
  cacheLife("hours");
  const rows = await db()
    .select()
    .from(recipes)
    .where(eq(recipes.status, "published"))
    .orderBy(desc(recipes.featured), asc(recipes.createdAt), asc(recipes.title));
  return rows.map((r) => ({
    ...r,
    createdAt: r.createdAt.getTime(),
    totalMinutes: r.prepMinutes + r.cookMinutes,
  }));
}
export type RecipeView = Awaited<ReturnType<typeof getRecipes>>[number];
