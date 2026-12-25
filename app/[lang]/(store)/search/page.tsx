import type { Metadata } from "next";
import { Suspense } from "react";
import { SearchResults } from "@/components/store/search-results";
import { CardSkeletons } from "@/components/store/skeletons";
import { toCard } from "@/lib/card";
import { getCatalog } from "@/lib/data/catalog";
import { getArticles, getRecipes } from "@/lib/data/editorial";
import { two } from "@/lib/i18n";
import { pageLang } from "@/lib/lang";

export async function generateMetadata(): Promise<Metadata> {
  return { title: two(await pageLang())("جست‌وجو", "Search"), robots: { index: false } };
}

export default async function SearchPage(props: PageProps<"/[lang]/search">) {
  const t = two(await pageLang());
  return (
    <div className="shell pt-10 pb-16 md:pt-16 md:pb-20">
      <h1 className="rise underlined text-d1">{t("دنبال چه می‌گردید؟", "What are you after?")}</h1>
      <Suspense
        fallback={
          <div role="status" aria-label={t("در حال جست‌وجو", "Searching")} className="mt-24">
            <CardSkeletons count={3} />
          </div>
        }
      >
        <Results searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}

/** Waits for the address, so a link to a search arrives with its results. */
async function Results({ searchParams }: Pick<PageProps<"/[lang]/search">, "searchParams">) {
  await searchParams;
  const lang = await pageLang();
  const [catalog, recipes, articles] = await Promise.all([getCatalog(lang), getRecipes(lang), getArticles(lang)]);
  return (
    <SearchResults
      products={catalog.map((p) => ({ card: toCard(p), words: p.words.all }))}
      recipes={recipes.map(({ id, slug, title, excerpt, cover, totalMinutes, difficulty, category, categoryName, productSlug, words }) => ({ id, slug, title, excerpt, cover, totalMinutes, difficulty, category, categoryName, productSlug, words }))}
      articles={articles.map(({ id, slug, title, excerpt, cover, readingMinutes, publishedAt, category, categoryName, words }) => ({ id, slug, title, excerpt, cover, readingMinutes, publishedAt, category, categoryName, words }))}
    />
  );
}
