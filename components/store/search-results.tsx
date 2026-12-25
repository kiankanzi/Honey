"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Button } from "@/components/ui/button";
import type { CardProduct } from "@/lib/card";
import { plural } from "@/lib/format";
import { hits, wordsOf } from "@/lib/search";
import { LiveSearch } from "./live-search";
import type { ArticleCardData, RecipeCardData } from "./list-filter";
import { Empty } from "./page-header";
import { ProductCard } from "./product-card";
import { ArticleRow, RecipeCard } from "./story-cards";

const starts = ["Lavender", "Cheese", "Breakfast", "Tea", "Winter"];
const move = { type: "spring", duration: 0.5, bounce: 0.06 } as const;

/** Everything on the site in one search. Results change as you type and the address keeps the search. */
export function SearchResults({
  products,
  recipes,
  articles,
}: {
  products: { card: CardProduct; words: string }[];
  recipes: RecipeCardData[];
  articles: ArticleCardData[];
}) {
  const q = (useSearchParams().get("q") ?? "").slice(0, 100);
  const set = (next: string) => window.history.replaceState(null, "", next ? `/search?q=${encodeURIComponent(next)}` : "/search");
  const words = wordsOf(q);
  const goods = products.filter((p) => hits(words, p.words));
  const dishes = recipes.filter((r) => hits(words, r.words));
  const reads = articles.filter((a) => hits(words, a.words));
  const total = goods.length + dishes.length + reads.length;
  return (
    <>
      <LiveSearch q={q} label="Search products, recipes and the journal" onSearch={set} className="mt-6 h-14 max-w-2xl text-lg" />
      <p role="status" className="mt-4 min-h-6 text-muted-foreground">
        {words.length > 0 && total > 0 && `${plural(total, "result")} for “${q.trim()}”`}
      </p>
      {!words.length ? (
        <div className="mt-4">
          <p className="text-lg">Look for a honey, a dish or something you&rsquo;ve wondered about bees. Or start with one of these.</p>
          <div className="mt-5 flex flex-wrap gap-2.5">
            {starts.map((s) => (
              <Button key={s} variant="outline" className="rounded-full" onClick={() => set(s.toLowerCase())}>
                {s}
              </Button>
            ))}
          </div>
        </div>
      ) : total === 0 ? (
        <div className="mt-6">
          <Empty
            title={`Nothing found for “${q.trim()}”`}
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
        <div className="mt-6 grid gap-14 md:gap-18">
          {goods.length > 0 && (
            <Group id="r-products" title="In the shop" className="grid gap-x-4 gap-y-10 min-[360px]:grid-cols-2 md:gap-x-6 lg:grid-cols-4">
              {goods.map(({ card }) => (
                <Item key={card.id} className="grid">
                  <ProductCard product={card} sizes="(min-width: 1024px) 21rem, 50vw" />
                </Item>
              ))}
            </Group>
          )}
          {dishes.length > 0 && (
            <Group id="r-recipes" title="Recipes" className="grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:grid-cols-4">
              {dishes.map((r) => (
                <Item key={r.id}>
                  <RecipeCard recipe={r} ratio="aspect-square" sizes="(min-width: 1024px) 21rem, 50vw" />
                </Item>
              ))}
            </Group>
          )}
          {reads.length > 0 && (
            <Group id="r-journal" title="Journal" className="grid gap-x-14 lg:grid-cols-2">
              {reads.map((a) => (
                <Item key={a.id} className="border-t">
                  <ArticleRow article={a} />
                </Item>
              ))}
            </Group>
          )}
        </div>
      )}
    </>
  );
}

function Group({ id, title, className, children }: { id: string; title: string; className: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className="mb-6 text-d3">
        {title}
      </h2>
      <ul className={className}>
        <AnimatePresence initial={false} mode="popLayout">
          {children}
        </AnimatePresence>
      </ul>
    </section>
  );
}

/** Takes the ref on, because the exit animation measures the list item. */
function Item({ className, children, ref }: { className?: string; children: React.ReactNode; ref?: React.Ref<HTMLLIElement> }) {
  return (
    <motion.li ref={ref} layout="position" transition={move} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.12 } }} className={className}>
      {children}
    </motion.li>
  );
}
