import type { MetadataRoute } from "next";
import { getCatalog } from "@/lib/data/catalog";
import { getArticles, getRecipes } from "@/lib/data/editorial";
import { site } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, recipes, articles] = await Promise.all([getCatalog(), getRecipes(), getArticles()]);
  const pages = ["", "/shop", "/find", "/gift-sets", "/our-story", "/recipes", "/journal", "/contact", "/faq", "/shipping-returns", "/privacy", "/terms", "/credits", "/experience"];
  return [
    ...pages.map((p) => ({ url: `${site.url}${p}` })),
    ...products.map((p) => ({ url: `${site.url}/shop/${p.slug}` })),
    ...recipes.map((r) => ({ url: `${site.url}/recipes/${r.slug}` })),
    ...articles.map((a) => ({ url: `${site.url}/journal/${a.slug}`, lastModified: new Date(a.publishedAt) })),
  ];
}
