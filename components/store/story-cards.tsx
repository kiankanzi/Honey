import Link from "next/link";
import type { ArticleView, RecipeView } from "@/lib/data/editorial";
import { longDate, minutes } from "@/lib/format";
import { cutoutFor } from "@/lib/honey";
import { cn } from "@/lib/utils";
import { Jar } from "./jar";
import { Photo } from "./photo";

export const recipeMeta = (r: Pick<RecipeView, "totalMinutes" | "difficulty">) =>
  `${minutes(r.totalMinutes)}, ${r.difficulty.toLowerCase()}`;

export function RecipeCard({
  recipe,
  sizes = "(min-width: 1024px) 28rem, (min-width: 640px) 50vw, 100vw",
  ratio = "aspect-4/5",
  headingLevel: Heading = "h3",
  lead,
}: {
  recipe: Pick<RecipeView, "slug" | "title" | "excerpt" | "cover" | "totalMinutes" | "difficulty" | "category" | "productSlug">;
  sizes?: string;
  ratio?: string;
  headingLevel?: "h2" | "h3";
  /** Takes the height it's given, with its introduction. */
  lead?: boolean;
}) {
  // The honey it's cooked with, standing in the corner of the picture.
  const jar = cutoutFor(recipe.productSlug ?? "");
  return (
    <article className={cn("group relative", lead && "flex h-full flex-col")}>
      <div className={cn("relative overflow-hidden rounded-xl bg-ivory", lead ? "aspect-4/3 rounded-2xl lg:aspect-auto lg:min-h-96 lg:flex-1" : ratio)}>
        <Photo src={recipe.cover.src} alt={recipe.cover.alt} sizes={sizes} />
        {jar && (
          <span aria-hidden className={cn("absolute end-2.5 bottom-0 block transition-transform duration-400 ease-settle group-hover:-translate-y-1.5", lead ? "w-20 md:end-6 md:bottom-2 md:w-28" : "w-12 md:end-4 md:bottom-1 md:w-16")}>
            <Jar src={jar} sizes={lead ? "7rem" : "4rem"} flies={false} />
          </span>
        )}
      </div>
      <Heading className={lead ? "mt-5 text-d3" : "mt-4 text-[1.1875rem] leading-snug md:text-d4"}>
        <Link href={`/recipes/${recipe.slug}`} className="cover-link decoration-1 underline-offset-4 hover:underline">
          {recipe.title}
        </Link>
      </Heading>
      {lead && <p className="mt-2 max-w-[56ch] text-lg leading-relaxed text-pretty text-muted-foreground max-sm:text-base">{recipe.excerpt}</p>}
      <p className="mt-1.5 text-[0.9375rem] text-muted-foreground">{recipeMeta(recipe)}</p>
    </article>
  );
}

type ArticleLike = Pick<ArticleView, "slug" | "title" | "excerpt" | "cover" | "readingMinutes" | "publishedAt" | "category">;

const ArticleMeta = ({ article }: { article: ArticleLike }) => (
  <p className="mt-2.5 text-sm text-muted-foreground">
    <time dateTime={new Date(article.publishedAt).toISOString()}>{longDate(article.publishedAt)}</time>, {article.readingMinutes} min read
  </p>
);

/** The newest article, with its picture at full size. */
export function ArticleCard({ article, headingLevel: Heading = "h3" }: { article: ArticleLike; headingLevel?: "h2" | "h3" }) {
  return (
    <article className="group relative">
      <div className="relative aspect-3/2 overflow-hidden rounded-2xl bg-ivory">
        <Photo src={article.cover.src} alt={article.cover.alt} sizes="(min-width: 1024px) 48rem, 100vw" />
      </div>
      <Heading className="mt-5 text-d3 text-balance">
        <Link href={`/journal/${article.slug}`} className="cover-link decoration-1 underline-offset-4 hover:underline">
          {article.title}
        </Link>
      </Heading>
      <p className="mt-2 max-w-[62ch] text-lg leading-relaxed text-muted-foreground max-sm:text-base">{article.excerpt}</p>
      <ArticleMeta article={article} />
    </article>
  );
}

export function ArticleRow({
  article,
  headingLevel: Heading = "h3",
  compact,
}: {
  article: ArticleLike;
  headingLevel?: "h2" | "h3";
  /** Without the introduction, for a narrow column. */
  compact?: boolean;
}) {
  return (
    <article
      className={cn(
        "relative grid grid-cols-[6.5rem_minmax(0,1fr)] gap-5 py-5",
        compact ? "sm:grid-cols-[8rem_minmax(0,1fr)] md:py-6" : "sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-8 md:py-7",
      )}
    >
      <div className={cn("relative aspect-square overflow-hidden rounded-xl bg-ivory", !compact && "sm:aspect-4/3")}>
        <Photo src={article.cover.src} alt="" sizes="(min-width: 640px) 11rem, 7rem" />
      </div>
      <div className="flex flex-col justify-center">
        <Heading className={cn("text-d4", !compact && "md:text-[1.625rem] md:leading-tight")}>
          <Link href={`/journal/${article.slug}`} className="cover-link decoration-1 underline-offset-4 hover:underline">
            {article.title}
          </Link>
        </Heading>
        {!compact && <p className="mt-2 max-w-[62ch] text-muted-foreground max-sm:hidden">{article.excerpt}</p>}
        <ArticleMeta article={article} />
      </div>
    </article>
  );
}
