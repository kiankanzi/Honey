import Link from "next/link";
import type { ArticleView, RecipeView } from "@/lib/data/editorial";
import { longDate, minutes } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Photo } from "./photo";

export const recipeMeta = (r: Pick<RecipeView, "totalMinutes" | "difficulty">) =>
  `${minutes(r.totalMinutes)}, ${r.difficulty.toLowerCase()}`;

export function RecipeCard({
  recipe,
  sizes = "(min-width: 1024px) 28rem, (min-width: 640px) 50vw, 100vw",
  ratio = "aspect-4/5",
  headingLevel: Heading = "h3",
}: {
  recipe: Pick<RecipeView, "slug" | "title" | "excerpt" | "cover" | "totalMinutes" | "difficulty" | "category">;
  sizes?: string;
  ratio?: string;
  headingLevel?: "h2" | "h3";
}) {
  return (
    <article className="relative">
      <div className={cn("relative overflow-hidden rounded-sm bg-ivory", ratio)}>
        <Photo src={recipe.cover.src} alt={recipe.cover.alt} sizes={sizes} />
      </div>
      <Heading className="mt-4 text-d4">
        <Link href={`/recipes/${recipe.slug}`} className="cover-link decoration-1 underline-offset-4 hover:underline">
          {recipe.title}
        </Link>
      </Heading>
      <p className="mt-1.5 text-[0.9375rem] text-muted-foreground">{recipeMeta(recipe)}</p>
    </article>
  );
}

export function ArticleRow({
  article,
  headingLevel: Heading = "h3",
}: {
  article: Pick<ArticleView, "slug" | "title" | "excerpt" | "cover" | "readingMinutes" | "publishedAt" | "category">;
  headingLevel?: "h2" | "h3";
}) {
  return (
    <article className="relative grid grid-cols-[6.5rem_minmax(0,1fr)] gap-5 py-6 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-8 md:py-8">
      <div className="relative aspect-4/5 overflow-hidden rounded-sm bg-ivory sm:aspect-4/3">
        <Photo src={article.cover.src} alt="" sizes="(min-width: 640px) 11rem, 7rem" />
      </div>
      <div className="flex flex-col justify-center">
        <Heading className="text-d4 md:text-[1.625rem] md:leading-tight">
          <Link href={`/journal/${article.slug}`} className="cover-link decoration-1 underline-offset-4 hover:underline">
            {article.title}
          </Link>
        </Heading>
        <p className="mt-2 max-w-[62ch] text-muted-foreground max-sm:hidden">{article.excerpt}</p>
        <p className="mt-2.5 text-sm text-muted-foreground">
          <time dateTime={new Date(article.publishedAt).toISOString()}>{longDate(article.publishedAt)}</time>, {article.readingMinutes} min read
        </p>
      </div>
    </article>
  );
}
