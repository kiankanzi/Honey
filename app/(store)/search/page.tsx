import type { Metadata } from "next";
import { Suspense } from "react";
import { SearchResults } from "@/components/store/search-results";
import { CardSkeletons } from "@/components/store/skeletons";
import { toCard } from "@/lib/card";
import { getCatalog } from "@/lib/data/catalog";
import { getArticles, getRecipes } from "@/lib/data/editorial";
import { getSearchItems } from "@/lib/data/search";

export const metadata: Metadata = { title: "Search", robots: { index: false } };

export default function SearchPage(props: PageProps<"/search">) {
  return (
    <div className="shell pt-10 pb-20 md:pt-12 md:pb-28">
      <h1 className="text-d2">Search</h1>
      <Suspense
        fallback={
          <div role="status" aria-label="Searching" className="mt-24">
            <CardSkeletons count={4} />
          </div>
        }
      >
        <Results searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}

/** Waits for the address, so a link to a search arrives with its results. */
async function Results({ searchParams }: Pick<PageProps<"/search">, "searchParams">) {
  await searchParams;
  const [items, catalog, recipes, articles] = await Promise.all([getSearchItems(), getCatalog(), getRecipes(), getArticles()]);
  const words = (href: string) => items.find((i) => i.href === href)?.text ?? "";
  return (
    <SearchResults
      products={catalog.map((p) => ({ card: toCard(p), words: words(`/shop/${p.slug}`) }))}
      recipes={recipes.map(({ id, slug, title, excerpt, cover, totalMinutes, difficulty, category, productSlug }) => ({
        id, slug, title, excerpt, cover, totalMinutes, difficulty, category, productSlug, words: words(`/recipes/${slug}`),
      }))}
      articles={articles.map(({ id, slug, title, excerpt, cover, readingMinutes, publishedAt, category }) => ({
        id, slug, title, excerpt, cover, readingMinutes, publishedAt, category, words: words(`/journal/${slug}`),
      }))}
    />
  );
}
