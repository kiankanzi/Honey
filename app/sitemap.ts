import type { MetadataRoute } from "next";
import { getCatalog } from "@/lib/data/catalog";
import { getArticles, getRecipes } from "@/lib/data/editorial";
import { localPath } from "@/lib/i18n";
import { site } from "@/lib/site";

const pages = ["/", "/shop", "/find", "/gift-sets", "/our-story", "/recipes", "/journal", "/contact", "/faq", "/shipping-returns", "/privacy", "/terms", "/credits"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, recipes, articles] = await Promise.all([getCatalog("fa"), getRecipes("fa"), getArticles("fa")]);
  const all = [
    ...pages.map((path) => ({ path, lastModified: undefined })),
    ...products.map((p) => ({ path: `/shop/${p.slug}`, lastModified: undefined })),
    ...recipes.map((r) => ({ path: `/recipes/${r.slug}`, lastModified: undefined })),
    ...articles.map((a) => ({ path: `/journal/${a.slug}`, lastModified: new Date(a.publishedAt) })),
  ];
  const full = (path: string) => `${site.url}${path === "/" ? "" : path}`;
  return [
    // Each page once in each language, and each one says where the other is.
    ...all.flatMap(({ path, lastModified }) => {
      const languages = { fa: full(path), en: full(localPath("en", path)) };
      return [
        { url: languages.fa, lastModified, alternates: { languages } },
        { url: languages.en, lastModified, alternates: { languages } },
      ];
    }),
    { url: full("/experience") },
  ];
}
