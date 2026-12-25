import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Cook } from "@/components/store/cook";
import { HoneyUsed } from "@/components/store/meals";
import { Crumbs } from "@/components/store/page-header";
import { Photo } from "@/components/store/photo";
import { ArticleSkeleton } from "@/components/store/skeletons";
import { RecipeCard } from "@/components/store/story-cards";
import { Button } from "@/components/ui/button";
import { toCard } from "@/lib/card";
import { getProduct } from "@/lib/data/catalog";
import { getRecipes } from "@/lib/data/editorial";
import { minutes } from "@/lib/format";
import { site } from "@/lib/site";

const find = async (slug: string) => (await getRecipes()).find((r) => r.slug === slug);

export async function generateStaticParams() {
  return (await getRecipes()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/recipes/[slug]">): Promise<Metadata> {
  const recipe = await find((await params).slug);
  if (!recipe) return { title: "Recipe not found" };
  return {
    title: recipe.title,
    description: recipe.excerpt,
    alternates: { canonical: `/recipes/${recipe.slug}` },
    openGraph: { title: recipe.title, description: recipe.excerpt, type: "article", images: [{ url: recipe.cover.src, alt: recipe.cover.alt }] },
  };
}

export default function RecipePage(props: PageProps<"/recipes/[slug]">) {
  return (
    <Suspense fallback={<ArticleSkeleton />}>
      <Recipe params={props.params} />
    </Suspense>
  );
}

async function Recipe({ params }: Pick<PageProps<"/recipes/[slug]">, "params">) {
  const { slug } = await params;
  const recipes = await getRecipes();
  const recipe = recipes.find((r) => r.slug === slug);
  if (!recipe) notFound();
  const product = recipe.productSlug ? await getProduct(recipe.productSlug) : null;
  // Starts from the one after this, so neighbouring pages suggest different things.
  const at = recipes.indexOf(recipe);
  const others = [...recipes.slice(at + 1), ...recipes.slice(0, at)];
  const related = [
    ...others.filter((r) => r.category === recipe.category),
    ...others.filter((r) => r.category !== recipe.category),
  ].slice(0, 3);

  const facts = [
    ["Prep", minutes(recipe.prepMinutes)],
    ["Cook", recipe.cookMinutes ? minutes(recipe.cookMinutes) : "None"],
    ["Serves", recipe.serves],
    ["Difficulty", recipe.difficulty],
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Recipe",
    name: recipe.title,
    description: recipe.excerpt,
    image: [new URL(recipe.cover.src, site.url).href],
    recipeCategory: recipe.category,
    recipeYield: recipe.serves,
    prepTime: `PT${recipe.prepMinutes}M`,
    cookTime: `PT${recipe.cookMinutes}M`,
    totalTime: `PT${recipe.totalMinutes}M`,
    recipeIngredient: recipe.ingredients.flatMap((g) => g.items),
    recipeInstructions: recipe.steps.map((text) => ({ "@type": "HowToStep", text })),
    author: { "@type": "Organization", name: site.name },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <article>
        <div className="shell pt-5 md:pt-7">
          <Crumbs trail={[{ href: "/recipes", label: "Recipes" }]} current={recipe.title} />
        </div>
        <div className="shell grid gap-x-14 gap-y-7 pt-5 pb-10 md:pt-6 md:pb-16 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:items-center xl:gap-x-20">
          <div className="jar-shape relative aspect-4/3 overflow-hidden bg-ivory lg:aspect-[1.08]">
            <Photo src={recipe.cover.src} alt={recipe.cover.alt} loading="eager" fetchPriority="high" quality={85} sizes="(min-width: 1024px) 46rem, 100vw" />
          </div>
          <div>
            <h1 className="text-d2 lg:text-[clamp(2.75rem,4.2vw,4.25rem)] lg:leading-[1.02]">{recipe.title}</h1>
            <p className="mt-4 max-w-[46ch] text-lg leading-relaxed text-pretty text-muted-foreground">{recipe.excerpt}</p>
            <dl className="mt-6 grid grid-cols-[repeat(4,auto)] justify-between gap-x-4 border-y py-4">
              {facts.map(([k, v]) => (
                <div key={k}>
                  <dt className="text-sm text-muted-foreground">{k}</dt>
                  <dd className="text-lg leading-snug">{v}</dd>
                </div>
              ))}
            </dl>
            <Cook title={recipe.title} steps={recipe.steps} ingredients={recipe.ingredients} className="mt-7 max-sm:w-full" />
          </div>
        </div>

        <div className="shell grid gap-x-14 gap-y-12 pb-16 md:pb-24 lg:grid-cols-[24rem_minmax(0,1fr)] xl:gap-x-20">
          <section aria-labelledby="ingredients" className="rounded-2xl bg-ivory p-6 md:p-7 lg:sticky lg:top-26 lg:self-start">
            <h2 id="ingredients" className="text-d3">
              Ingredients
            </h2>
            {recipe.ingredients.map((g, i) => (
              <div key={i} className="mt-5">
                {g.title && <h3 className="mb-1 font-sans text-base font-medium">{g.title}</h3>}
                <ul>
                  {g.items.map((item) => (
                    <li key={item} className="border-b border-charcoal/12 last:border-0">
                      <label className="flex cursor-pointer gap-3 py-2.5 transition-colors has-checked:text-muted-foreground has-checked:line-through">
                        <input type="checkbox" className="mt-0.5 size-5 shrink-0 accent-forest" />
                        {item}
                      </label>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            {product && <HoneyUsed product={toCard(product)} className="mt-6 bg-cream" />}
          </section>
          <section aria-labelledby="method">
            <h2 id="method" className="text-d3">
              Method
            </h2>
            <ol className="mt-5 max-w-[64ch] border-t">
              {recipe.steps.map((step, i) => (
                <li key={i} className="grid grid-cols-[3.25rem_minmax(0,1fr)] border-b py-6 text-lg leading-relaxed">
                  <span className="font-heading text-d3 leading-none text-gold-ink">{i + 1}</span>
                  <p>{step}</p>
                </li>
              ))}
            </ol>
            {recipe.note && (
              <p className="mt-8 max-w-[60ch] text-lg text-muted-foreground">
                <span className="font-medium text-foreground">Note:</span> {recipe.note}
              </p>
            )}
          </section>
        </div>
      </article>

      <section aria-labelledby="more" className="shell border-t pt-12 pb-20 md:pt-16 md:pb-28">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <h2 id="more" className="text-d3">
            Cook next
          </h2>
          <Button asChild variant="outline" size="sm">
            <Link href="/recipes">All recipes</Link>
          </Button>
        </div>
        <ul className="grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:grid-cols-3">
          {related.map((r, i) => (
            <li key={r.id} className={i === 2 ? "max-lg:hidden" : undefined}>
              <RecipeCard recipe={r} sizes="(min-width: 1024px) 28rem, 50vw" />
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
