import "server-only";
import { difficulty } from "@/lib/editorial";
import { minutes, money } from "@/lib/format";
import { digits, type Lang } from "@/lib/i18n";
import type { SearchItem } from "@/lib/search";
import { getCatalog } from "./catalog";
import { getArticles, getRecipes } from "./editorial";

export async function getSearchItems(lang: Lang): Promise<SearchItem[]> {
  const [catalog, recipes, articles] = await Promise.all([getCatalog(lang), getRecipes(lang), getArticles(lang)]);
  const fa = lang === "fa";
  return [
    ...catalog.map((p) => ({
      kind: "product" as const,
      href: `/shop/${p.slug}`,
      title: p.name,
      line: !p.inStock ? (fa ? "فعلاً تمام شده" : "Sold out for now") : p.variants.length > 1 ? (fa ? `از ${money(lang, p.from)}` : `From ${money(lang, p.from)}`) : money(lang, p.from),
      image: p.images[0]?.src ?? "",
      text: p.words.all,
    })),
    ...recipes.map((r) => ({
      kind: "recipe" as const,
      href: `/recipes/${r.slug}`,
      title: r.title,
      line: fa ? `${minutes(lang, r.totalMinutes)}، ${difficulty(lang, r.difficulty)}` : `${minutes(lang, r.totalMinutes)}, ${difficulty(lang, r.difficulty).toLowerCase()}`,
      image: r.cover.src,
      text: r.words,
    })),
    ...articles.map((a) => ({
      kind: "article" as const,
      href: `/journal/${a.slug}`,
      title: a.title,
      line: fa ? `${digits(lang, a.readingMinutes)} دقیقه خواندن` : `${a.readingMinutes} min read`,
      image: a.cover.src,
      text: a.words,
    })),
  ];
}
