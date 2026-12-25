import "server-only";
import { minutes, money } from "@/lib/format";
import type { SearchItem } from "@/lib/search";
import { getCatalog } from "./catalog";
import { getArticles, getRecipes } from "./editorial";

const text = (...parts: string[]) => parts.join(" ").toLowerCase();

export async function getSearchItems(): Promise<SearchItem[]> {
  const [catalog, recipes, articles] = await Promise.all([getCatalog(), getRecipes(), getArticles()]);
  return [
    ...catalog.map((p) => ({
      kind: "product" as const,
      href: `/shop/${p.slug}`,
      title: p.name,
      line: p.inStock ? `${p.variants.length > 1 ? "From " : ""}${money(p.fromCents)}` : "Sold out for now",
      image: p.images[0]?.src ?? "",
      text: text(p.name, p.summary, p.description, p.category.name, p.tasting ?? "", ...p.contents),
    })),
    ...recipes.map((r) => ({
      kind: "recipe" as const,
      href: `/recipes/${r.slug}`,
      title: r.title,
      line: `${minutes(r.totalMinutes)}, ${r.difficulty.toLowerCase()}`,
      image: r.cover.src,
      text: text(r.title, r.excerpt, r.category, ...r.ingredients.flatMap((g) => g.items)),
    })),
    ...articles.map((a) => ({
      kind: "article" as const,
      href: `/journal/${a.slug}`,
      title: a.title,
      line: `${a.readingMinutes} min read`,
      image: a.cover.src,
      text: text(a.title, a.excerpt, a.category, a.body),
    })),
  ];
}
