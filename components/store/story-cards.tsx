"use client";

import { Clock } from "lucide-react";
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

/** How a card lies down on a phone. */
const lying = "max-sm:grid max-sm:grid-cols-[7rem_minmax(0,1fr)] max-sm:rounded-xl max-sm:p-2";

/** How wide a card's picture is: a card in a row keeps it small beside the words on a phone. */
const shown = (row?: boolean) => `(min-width: 1024px) 24rem, (min-width: 640px) calc(50vw - 2rem), ${row ? "7.5rem" : "calc(100vw - 3.25rem)"}`;

/** A dish, with the honey it's cooked with standing in the corner of the picture. */
export function RecipeCard({
  recipe,
  headingLevel: Heading = "h3",
  lead,
  row,
  sizes = shown(row),
}: {
  recipe: Pick<RecipeView, "slug" | "title" | "excerpt" | "cover" | "totalMinutes" | "difficulty" | "productSlug">;
  sizes?: string;
  headingLevel?: "h2" | "h3";
  /** The large one at the head of the page, with its introduction beside it. */
  lead?: boolean;
  /** Lies down on a phone, with a small picture beside the words, so a long list stays short. */
  row?: boolean;
}) {
  const lang = useLang();
  const jar = cutoutFor(recipe.productSlug ?? "");
  return (
    <article className={cn("panel panel-press relative flex h-full flex-col p-2.5", lead && "md:grid md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]", row && lying)}>
      <div className={cn("relative shrink-0 overflow-hidden rounded-md bg-secondary", lead ? "aspect-[1.5] md:aspect-[1.6]" : "aspect-[1.35]", row && "max-sm:aspect-auto")}>
        <Photo src={recipe.cover.src} alt={recipe.cover.alt} sizes={sizes} loading={lead ? "eager" : "lazy"} fetchPriority={lead ? "high" : undefined} />
        {jar && (
          <span aria-hidden className={cn("absolute end-2 bottom-2 grid size-14 place-items-end justify-center rounded-[10px] bg-white/95 pb-1.5 shadow-lying", row && "max-sm:hidden")}>
            <Jar src={jar} sizes="3rem" flies={false} className="w-9" />
          </span>
        )}
      </div>
      <div className={cn("flex flex-1 flex-col px-2 pt-3.5 pb-2", lead && "justify-center md:px-8 md:py-6", row && "max-sm:py-1.5 max-sm:ps-3.5")}>
        <Heading className={cn(lead ? "text-d2" : "text-d4 leading-snug!", row && "max-sm:text-[1.0625rem]!")}>
          <Link href={`/recipes/${recipe.slug}`} className="cover-link">
            {recipe.title}
          </Link>
        </Heading>
        <p className={cn("mt-1.5 text-pretty text-muted-foreground", lead ? "text-[1.0625rem]" : "line-clamp-2 text-[0.9375rem] leading-relaxed", row && "max-sm:mt-1 max-sm:text-sm")}>{recipe.excerpt}</p>
        <p className={cn("flex items-center gap-1.5 text-sm font-medium text-muted-foreground", lead ? "mt-4" : "mt-auto pt-3", row && "max-sm:pt-1.5")}>
          <Clock aria-hidden className="size-4 text-brand" strokeWidth={2} />
          {recipeMeta(lang, recipe)}
        </p>
      </div>
    </article>
  );
}

export type ArticleLike = Pick<ArticleView, "slug" | "title" | "excerpt" | "cover" | "readingMinutes" | "publishedAt">;

export function ArticleMeta({ article, className }: { article: Pick<ArticleLike, "publishedAt" | "readingMinutes">; className?: string }) {
  const lang = useLang();
  const t = useTwo();
  return (
    <p className={cn("text-sm text-muted-foreground", className)}>
      <time dateTime={new Date(article.publishedAt).toISOString()}>{longDate(lang, article.publishedAt)}</time>
      {t("، ", ", ")}
      {readingTime(lang, article.readingMinutes)}
    </p>
  );
}

export function ArticleCard({ article, headingLevel: Heading = "h3", lead, row, sizes = shown(row) }: { article: ArticleLike; headingLevel?: "h2" | "h3"; lead?: boolean; row?: boolean; sizes?: string }) {
  return (
    <article className={cn("panel panel-press relative flex h-full flex-col p-2.5", lead && "md:grid md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]", row && lying)}>
      <div className={cn("relative shrink-0 overflow-hidden rounded-md bg-secondary", lead ? "aspect-[1.5] md:aspect-[1.6]" : "aspect-[1.6]", row && "max-sm:aspect-auto")}>
        <Photo src={article.cover.src} alt={article.cover.alt} sizes={sizes} loading={lead ? "eager" : "lazy"} fetchPriority={lead ? "high" : undefined} />
      </div>
      <div className={cn("flex flex-1 flex-col px-2 pt-3.5 pb-2", lead && "justify-center md:px-8 md:py-6", row && "max-sm:py-1.5 max-sm:ps-3.5")}>
        <Heading className={cn(lead ? "text-d2" : "text-d4 leading-snug!", row && "max-sm:text-[1.0625rem]!")}>
          <Link href={`/journal/${article.slug}`} className="cover-link">
            {article.title}
          </Link>
        </Heading>
        <p className={cn("mt-1.5 text-pretty text-muted-foreground", lead ? "text-[1.0625rem]" : "line-clamp-2 text-[0.9375rem] leading-relaxed", row && "max-sm:mt-1 max-sm:text-sm")}>{article.excerpt}</p>
        <ArticleMeta article={article} className={cn(lead ? "mt-4" : "mt-auto pt-3", row && "max-sm:pt-1.5")} />
      </div>
    </article>
  );
}

/** A title with a small picture, for narrow places. */
export function ArticleRow({ article, headingLevel: Heading = "h3" }: { article: ArticleLike; headingLevel?: "h2" | "h3" }) {
  return (
    <article className="panel panel-press relative grid grid-cols-[5.5rem_minmax(0,1fr)] items-center gap-4 p-2.5">
      <div className="relative aspect-square overflow-hidden rounded-md bg-secondary">
        <Photo src={article.cover.src} alt="" sizes="6rem" />
      </div>
      <div className="min-w-0 pe-2">
        <Heading className="leading-snug font-bold!">
          <Link href={`/journal/${article.slug}`} className="cover-link">
            {article.title}
          </Link>
        </Heading>
        <ArticleMeta article={article} className="mt-1" />
      </div>
    </article>
  );
}
