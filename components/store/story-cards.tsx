"use client";

import type { ArticleView, RecipeView } from "@/lib/data/editorial";
import { difficulty } from "@/lib/editorial";
import { longDate, minutes } from "@/lib/format";
import { cutoutFor } from "@/lib/honey";
import { two, type Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { Jar } from "./jar";
import { Link, useLang, useTwo } from "./lang";
import { Photo } from "./photo";

export const recipeMeta = (lang: Lang, r: Pick<RecipeView, "totalMinutes" | "difficulty">) => `${minutes(lang, r.totalMinutes)}${two(lang)("، ", ", ")}${difficulty(lang, r.difficulty).toLowerCase()}`;
export const readingTime = (lang: Lang, n: number) => (lang === "fa" ? `${minutes(lang, n)} خواندن` : `${n} min read`);

/** A dish seen from above, on its plate. */
export function RecipeCard({
  recipe,
  sizes = "(min-width: 1024px) 26rem, 50vw",
  headingLevel: Heading = "h3",
  lead,
}: {
  recipe: Pick<RecipeView, "slug" | "title" | "excerpt" | "cover" | "totalMinutes" | "difficulty" | "productSlug">;
  sizes?: string;
  headingLevel?: "h2" | "h3";
  /** The big plate at the head of the table, with its introduction beside it. */
  lead?: boolean;
}) {
  const lang = useLang();
  // The honey it's cooked with, standing next to the plate.
  const jar = cutoutFor(recipe.productSlug ?? "");
  return (
    <article className={cn("group relative", lead && "grid items-center gap-x-14 gap-y-7 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]")}>
      <div className={cn("relative", lead && "mx-auto w-full max-w-[42rem] max-md:max-w-[88%]")}>
        <div className="aspect-square rounded-full bg-milk p-[3.2%] shadow-[0_40px_60px_-44px_rgb(51_32_15/0.6),0_8px_20px_-14px_rgb(51_32_15/0.35)] transition-[rotate,box-shadow] duration-1200 ease-settle group-hover:rotate-[4deg] rtl:group-hover:-rotate-[4deg]">
          <div className="relative size-full overflow-hidden rounded-full bg-wax">
            <Photo src={recipe.cover.src} alt={recipe.cover.alt} sizes={sizes} loading={lead ? "eager" : "lazy"} />
          </div>
        </div>
        {jar && (
          <span aria-hidden className={cn("absolute end-[1%] bottom-[1%] block w-[23%] transition-transform duration-800 ease-settle group-hover:-translate-y-2", !lead && "max-md:w-[28%]")}>
            <Jar src={jar} sizes={lead ? "10rem" : "6rem"} flies={false} />
          </span>
        )}
      </div>
      <div className={cn(lead ? "max-md:text-center" : "mt-5 text-center")}>
        <Heading className={lead ? "text-d2" : "text-[1.125rem] leading-[1.55] text-balance md:text-d4"}>
          <Link href={`/recipes/${recipe.slug}`} className="cover-link">
            {recipe.title}
          </Link>
        </Heading>
        {lead && <p className="mt-3 max-w-[46ch] text-lg text-pretty text-muted-foreground max-md:mx-auto">{recipe.excerpt}</p>}
        <p className={cn("text-[0.9375rem] text-muted-foreground", lead ? "mt-3" : "mt-1")}>{recipeMeta(lang, recipe)}</p>
      </div>
    </article>
  );
}

export type ArticleLike = Pick<ArticleView, "slug" | "title" | "excerpt" | "cover" | "readingMinutes" | "publishedAt">;

export function ArticleMeta({ article, className }: { article: Pick<ArticleLike, "publishedAt" | "readingMinutes">; className?: string }) {
  const lang = useLang();
  const t = useTwo();
  return (
    <p className={cn("text-[0.9375rem] text-muted-foreground", className)}>
      <time dateTime={new Date(article.publishedAt).toISOString()}>{longDate(lang, article.publishedAt)}</time>
      {t("، ", ", ")}
      {readingTime(lang, article.readingMinutes)}
    </p>
  );
}

/** An article with its picture cut like a leaf. The cut turns over from one to the next. */
export function ArticleCard({ article, headingLevel: Heading = "h3", at = 0, sizes = "(min-width: 768px) 44rem, 100vw" }: { article: ArticleLike; headingLevel?: "h2" | "h3"; at?: number; sizes?: string }) {
  return (
    <article className="group relative">
      <div className={cn("relative aspect-[1.4] overflow-hidden bg-wax", at % 2 ? "leaf -scale-x-100 [&>img]:-scale-x-100" : "leaf")}>
        <Photo src={article.cover.src} alt={article.cover.alt} sizes={sizes} className="transition-[scale] duration-1200 ease-settle group-hover:scale-105" />
      </div>
      <Heading className="mt-5 text-d3">
        <Link href={`/journal/${article.slug}`} className="cover-link decoration-honey decoration-2 underline-offset-[0.25em] group-hover:underline">
          {article.title}
        </Link>
      </Heading>
      <p className="mt-2 max-w-[56ch] text-pretty text-muted-foreground max-sm:hidden">{article.excerpt}</p>
      <ArticleMeta article={article} className="mt-2" />
    </article>
  );
}

/** A title with a small picture, for narrow places. */
export function ArticleRow({ article, headingLevel: Heading = "h3" }: { article: ArticleLike; headingLevel?: "h2" | "h3" }) {
  return (
    <article className="group relative grid grid-cols-[5.5rem_minmax(0,1fr)] items-center gap-5 py-3 sm:grid-cols-[7rem_minmax(0,1fr)]">
      <div className="pebble-3 relative aspect-square overflow-hidden bg-wax">
        <Photo src={article.cover.src} alt="" sizes="7rem" className="transition-[scale] duration-900 ease-settle group-hover:scale-108" />
      </div>
      <div>
        <Heading className="text-d4">
          <Link href={`/journal/${article.slug}`} className="cover-link">
            {article.title}
          </Link>
        </Heading>
        <ArticleMeta article={article} className="mt-1" />
      </div>
    </article>
  );
}
