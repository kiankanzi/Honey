"use client";

import { Search } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Button } from "@/components/ui/button";
import type { CardProduct } from "@/lib/card";
import { count } from "@/lib/format";
import { localPath } from "@/lib/i18n";
import { hits, wordsOf } from "@/lib/search";
import { cn } from "@/lib/utils";
import { Link, useLang, useTwo } from "./lang";
import type { ArticleCardData, RecipeCardData } from "./list-filter";
import { LiveSearch } from "./live-search";
import { settle } from "./motion";
import { Empty } from "./page-notes";
import { Photo } from "./photo";
import { ProductCard } from "./product-card";
import { ArticleRow, RecipeCard } from "./story-cards";

/** Places to begin: things people look for, with a picture of each. */
const starts = [
  { fa: "پنیر", en: "Cheese", image: "/images/cheese-board.webp" },
  { fa: "صبحانه", en: "Breakfast", image: "/images/fa/sofreh.webp" },
  { fa: "چای", en: "Tea", image: "/images/ginger-lemon.webp" },
  { fa: "اسطوخودوس", en: "Lavender", image: "/images/lavender.webp" },
  { fa: "شانه", en: "Comb", image: "/images/comb-macro.webp" },
];
const stones = ["pebble", "pebble-2", "pebble-3", "pebble-4"];
const move = { duration: 0.6, ease: settle } as const;

/** Everything on the site in one search. Results change as you type and the address keeps the search. */
export function SearchResults({ products, recipes, articles }: { products: { card: CardProduct; words: string }[]; recipes: RecipeCardData[]; articles: ArticleCardData[] }) {
  const lang = useLang();
  const t = useTwo();
  const q = (useSearchParams().get("q") ?? "").slice(0, 100);
  const base = localPath(lang, "/search");
  const set = (next: string) => window.history.replaceState(null, "", next ? `${base}?q=${encodeURIComponent(next)}` : base);
  const words = wordsOf(q);
  const goods = products.filter((p) => hits(words, p.words));
  const dishes = recipes.filter((r) => hits(words, r.words));
  const reads = articles.filter((a) => hits(words, a.words));
  const total = goods.length + dishes.length + reads.length;
  return (
    <>
      <div className="relative mt-5 max-w-4xl md:mt-7">
        <Search aria-hidden strokeWidth={1.5} className="pointer-events-none absolute start-6 top-1/2 z-1 size-6 -translate-y-1/2 text-muted-foreground md:start-8 md:size-7" />
        <LiveSearch q={q} label={t("نام عسل، غذا یا هر چیزی دربارهٔ زنبورها", "A honey, a dish or anything about bees")} onSearch={set} className="h-18 rounded-full border-transparent bg-milk ps-15 pe-7 text-lg shadow-[0_24px_40px_-30px_rgb(51_32_15/0.6)] md:h-24 md:ps-19 md:text-2xl" />
      </div>
      <p role="status" className="mt-4 min-h-7 text-muted-foreground">
        {words.length > 0 && total > 0 && t(`${count(lang, total, "نتیجه", "result")} برای «${q.trim()}»`, `${count(lang, total, "", "result")} for “${q.trim()}”`)}
      </p>
      {!words.length ? (
        <div className="mt-6 md:mt-10">
          <h2 className="text-d3">{t("یا از یکی از این‌ها شروع کنید", "Or start with one of these")}</h2>
          <ul className="no-scrollbar -mx-5 mt-6 flex gap-4 overflow-x-auto px-5 pb-2 md:mx-0 md:mt-8 md:grid md:grid-cols-5 md:gap-7 md:px-0">
            {starts.map((s, i) => (
              <li key={s.en} className={cn("w-36 shrink-0 md:w-auto", i % 2 === 1 && "md:mt-10")}>
                <button type="button" onClick={() => set(lang === "fa" ? s.fa : s.en.toLowerCase())} className="group w-full text-center">
                  <span className={cn("relative block aspect-square overflow-hidden bg-wax", stones[i % 4])}>
                    <Photo src={s.image} alt="" sizes="(min-width: 768px) 16rem, 9rem" className="transition-[scale] duration-1200 ease-settle group-hover:scale-107" />
                  </span>
                  <span className="mt-3.5 block heading text-d4 decoration-honey decoration-2 underline-offset-6 group-hover:underline">{t(s.fa, s.en)}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : total === 0 ? (
        <Empty
          title={t(`چیزی برای «${q.trim()}» پیدا نشد`, `Nothing found for “${q.trim()}”`)}
          className="md:pt-14"
          action={
            <>
              <Button asChild size="lg">
                <Link href="/shop">{t("دیدن فروشگاه", "Browse the shop")}</Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/contact">{t("از ما بپرسید", "Ask us")}</Link>
              </Button>
            </>
          }
        >
          {t("املای کلمه را نگاه کنید، یا فقط یک کلمه بنویسید.", "Check the spelling, or try one word on its own.")}
        </Empty>
      ) : (
        <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-20 md:mt-8 md:gap-28">
          {goods.length > 0 && (
            <Group id="r-products" title={t("در فروشگاه", "In the shop")} className="grid gap-x-4 gap-y-10 min-[360px]:grid-cols-2 md:gap-x-10 md:gap-y-14 lg:grid-cols-4 lg:gap-x-10">
              {goods.map(({ card }, i) => (
                <Item key={card.id} className="grid">
                  <ProductCard product={card} at={i} sizes="(min-width: 1024px) 19rem, 50vw" />
                </Item>
              ))}
            </Group>
          )}
          {dishes.length > 0 && (
            <Group id="r-recipes" title={t("در آشپزخانه", "In the kitchen")} className="grid grid-cols-2 gap-x-5 gap-y-10 md:gap-x-12 lg:grid-cols-4">
              {dishes.map((r) => (
                <Item key={r.id}>
                  <RecipeCard recipe={r} sizes="(min-width: 1024px) 19rem, 50vw" />
                </Item>
              ))}
            </Group>
          )}
          {reads.length > 0 && (
            <Group id="r-journal" title={t("در یادداشت‌ها", "In the journal")} className="grid gap-x-16 gap-y-3 lg:grid-cols-2">
              {reads.map((a) => (
                <Item key={a.id}>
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
      <h2 id={id} className="mb-6 text-d2 md:mb-9">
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
    <motion.li ref={ref} layout="position" transition={move} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: 0.12 } }} className={className}>
      {children}
    </motion.li>
  );
}
