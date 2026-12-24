import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { RecipeBrowser } from "@/components/store/list-filter";
import { PageHeader } from "@/components/store/page-header";
import { Photo } from "@/components/store/photo";
import { CardSkeletons } from "@/components/store/skeletons";
import { recipeMeta } from "@/components/store/story-cards";
import { Button } from "@/components/ui/button";
import { getRecipes } from "@/lib/data/editorial";

const leadOf = <T extends { featured: boolean }>(items: T[]) => items.find((i) => i.featured) ?? items[0];

export const metadata: Metadata = {
  title: "Honey recipes",
  description: "Breakfasts, bakes, roasts and drinks that use honey as an ingredient, with times and difficulty for each.",
  alternates: { canonical: "/recipes" },
};

export default async function RecipesPage(props: PageProps<"/recipes">) {
  const recipes = await getRecipes();
  const lead = leadOf(recipes);
  return (
    <>
      <PageHeader title="Recipes">
        <p>Cooked in an ordinary kitchen on ordinary days. Each one says which honey we&rsquo;d reach for, and why.</p>
      </PageHeader>
      {lead && (
        <article className="shell relative grid gap-x-12 gap-y-6 pb-14 md:pb-20 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end">
          <div className="relative aspect-4/3 overflow-hidden rounded-sm bg-ivory">
            <Photo src={lead.cover.src} alt={lead.cover.alt} loading="eager" sizes="(min-width: 1024px) 50rem, 100vw" />
          </div>
          <div className="lg:pb-6">
            <h2 className="text-d2">{lead.title}</h2>
            <p className="mt-4 max-w-[44ch] text-lg text-muted-foreground">{lead.excerpt}</p>
            <p className="mt-3 text-muted-foreground">{recipeMeta(lead)}</p>
            <Button asChild className="mt-6">
              <Link href={`/recipes/${lead.slug}`}>Cook this</Link>
            </Button>
          </div>
        </article>
      )}
      <Suspense
        fallback={
          <div role="status" aria-label="Loading recipes" className="shell pb-28">
            <CardSkeletons />
          </div>
        }
      >
        <Browser searchParams={props.searchParams} />
      </Suspense>
    </>
  );
}

async function Browser({ searchParams }: Pick<PageProps<"/recipes">, "searchParams">) {
  await searchParams;
  const recipes = await getRecipes();
  return (
    <RecipeBrowser
      leadId={leadOf(recipes)?.id}
      recipes={recipes.map((r) => ({
        id: r.id,
        slug: r.slug,
        title: r.title,
        excerpt: r.excerpt,
        cover: r.cover,
        totalMinutes: r.totalMinutes,
        difficulty: r.difficulty,
        category: r.category,
        words: r.ingredients.flatMap((g) => g.items).join(" "),
      }))}
    />
  );
}
