import type { Metadata } from "next";
import { Suspense } from "react";
import { RecipeBrowser } from "@/components/store/list-filter";
import { PageHeader } from "@/components/store/page-header";
import { CardSkeletons } from "@/components/store/skeletons";
import { getRecipes } from "@/lib/data/editorial";

const leadOf = <T extends { featured: boolean }>(items: T[]) => items.find((i) => i.featured) ?? items[0];

export const metadata: Metadata = {
  title: "Honey recipes",
  description: "Breakfasts, bakes, roasts and drinks that use honey as an ingredient, with times and difficulty for each.",
  alternates: { canonical: "/recipes" },
};

export default function RecipesPage(props: PageProps<"/recipes">) {
  return (
    <>
      <PageHeader title="What are you cooking?" className="pb-6 md:pt-12 md:pb-8">
        <p>Each recipe says which honey we&rsquo;d reach for, and why. Tell us how long you&rsquo;ve got.</p>
      </PageHeader>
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
        productSlug: r.productSlug,
        words: r.ingredients.flatMap((g) => g.items).join(" "),
      }))}
    />
  );
}
