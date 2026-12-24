import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Empty } from "@/components/store/page-header";
import { ProductCard } from "@/components/store/product-card";
import { CardSkeletons } from "@/components/store/skeletons";
import { ArticleRow, RecipeCard } from "@/components/store/story-cards";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toCard } from "@/lib/card";
import { getCatalog } from "@/lib/data/catalog";
import { getArticles, getRecipes } from "@/lib/data/editorial";
import { plural } from "@/lib/format";

export const metadata: Metadata = { title: "Search", robots: { index: false } };

export default function SearchPage(props: PageProps<"/search">) {
  return (
    <div className="shell pt-10 pb-20 md:pt-16 md:pb-28">
      <h1 className="text-d2">Search</h1>
      <Suspense
        fallback={
          <div role="status" aria-label="Searching" className="mt-24">
            <CardSkeletons count={3} />
          </div>
        }
      >
        <Results searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}

async function Results({ searchParams }: Pick<PageProps<"/search">, "searchParams">) {
  const raw = (await searchParams).q;
  const q = (Array.isArray(raw) ? raw[0] : (raw ?? "")).trim().slice(0, 100);
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const hit = (...parts: string[]) => {
    const hay = parts.join(" ").toLowerCase();
    return words.length > 0 && words.every((w) => hay.includes(w) || (w.length > 4 && w.endsWith("s") && hay.includes(w.slice(0, -1))));
  };
  const [catalog, recipes, articles] = await Promise.all([getCatalog(), getRecipes(), getArticles()]);
  const products = catalog.filter((p) => hit(p.name, p.summary, p.description, p.category.name, p.tasting ?? "", ...p.contents));
  const dishes = recipes.filter((r) => hit(r.title, r.excerpt, r.category, ...r.ingredients.flatMap((g) => g.items)));
  const reads = articles.filter((a) => hit(a.title, a.excerpt, a.category, a.body));
  const total = products.length + dishes.length + reads.length;

  return (
    <>
      <form action="/search" role="search" className="mt-6 flex max-w-2xl gap-2.5">
        <Input key={q} name="q" type="search" defaultValue={q} aria-label="Search" placeholder="Lavender, crêpes, winter" className="h-13" />
        <Button type="submit" size="lg">
          Search
        </Button>
      </form>
      {!q ? (
        <p className="mt-10 text-lg text-muted-foreground">Look for a honey, a dish or something you&rsquo;ve wondered about bees.</p>
      ) : total === 0 ? (
        <div className="mt-10">
          <Empty
            title={`Nothing found for “${q}”`}
            action={
              <>
                <Button asChild>
                  <Link href="/shop">Browse the shop</Link>
                </Button>
                <Button asChild variant="outline">
                  <Link href="/contact">Ask us</Link>
                </Button>
              </>
            }
          >
            Check the spelling, or try one word on its own.
          </Empty>
        </div>
      ) : (
        <div className="mt-6 grid gap-16 md:gap-20">
          <p role="status" className="text-muted-foreground">
            {plural(total, "result")} for “{q}”
          </p>
          {products.length > 0 && (
            <section aria-labelledby="r-products">
              <h2 id="r-products" className="mb-6 text-d3">
                In the shop
              </h2>
              <ul className="grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:grid-cols-4">
                {products.map((p) => (
                  <li key={p.id} className="grid">
                    <ProductCard product={toCard(p)} />
                  </li>
                ))}
              </ul>
            </section>
          )}
          {dishes.length > 0 && (
            <section aria-labelledby="r-recipes">
              <h2 id="r-recipes" className="mb-6 text-d3">
                Recipes
              </h2>
              <ul className="grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:grid-cols-4">
                {dishes.map((r) => (
                  <li key={r.id}>
                    <RecipeCard recipe={r} sizes="(min-width: 1024px) 20rem, 50vw" />
                  </li>
                ))}
              </ul>
            </section>
          )}
          {reads.length > 0 && (
            <section aria-labelledby="r-journal">
              <h2 id="r-journal" className="mb-2 text-d3">
                Journal
              </h2>
              <div className="divide-y border-y">
                {reads.map((a) => (
                  <ArticleRow key={a.id} article={a} />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </>
  );
}
