import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Crumbs } from "@/components/store/page-header";
import { Photo } from "@/components/store/photo";
import { ArticleSkeleton } from "@/components/store/skeletons";
import { RecipeCard } from "@/components/store/story-cards";
import { Button } from "@/components/ui/button";
import { getProduct } from "@/lib/data/catalog";
import { getRecipes } from "@/lib/data/editorial";
import { minutes, money } from "@/lib/format";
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
        <div className="shell grid gap-x-16 gap-y-8 pt-5 pb-12 md:pt-7 md:pb-16 lg:grid-cols-2 lg:items-center">
          <div>
            <Crumbs trail={[{ href: "/recipes", label: "Recipes" }]} current={recipe.title} />
            <h1 className="mt-8 text-d2 lg:mt-14">{recipe.title}</h1>
            <p className="mt-4 max-w-[48ch] text-lg leading-relaxed text-muted-foreground">{recipe.excerpt}</p>
            <dl className="mt-8 grid max-w-md grid-cols-2 gap-x-8 gap-y-4 border-t pt-6">
              {facts.map(([k, v]) => (
                <div key={k}>
                  <dt className="text-sm text-muted-foreground">{k}</dt>
                  <dd className="text-lg">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="relative aspect-5/4 overflow-hidden rounded-sm bg-ivory lg:aspect-square">
            <Photo src={recipe.cover.src} alt={recipe.cover.alt} loading="eager" fetchPriority="high" quality={85} sizes="(min-width: 1024px) 44rem, 100vw" />
          </div>
        </div>

        <div className="shell grid gap-x-16 gap-y-12 pb-16 md:pb-24 lg:grid-cols-[22rem_minmax(0,1fr)]">
          <section aria-labelledby="ingredients" className="rounded-lg bg-ivory p-6 md:p-8 lg:sticky lg:top-28 lg:self-start">
            <h2 id="ingredients" className="text-d3">
              Ingredients
            </h2>
            {recipe.ingredients.map((g, i) => (
              <div key={i} className="mt-5">
                {g.title && <h3 className="mb-1 font-sans text-base font-medium">{g.title}</h3>}
                <ul>
                  {g.items.map((item) => (
                    <li key={item} className="border-b border-charcoal/12 last:border-0">
                      <label className="flex cursor-pointer gap-3 py-2.5 has-checked:text-muted-foreground has-checked:line-through">
                        <input type="checkbox" className="mt-1 size-4 shrink-0 accent-forest" />
                        {item}
                      </label>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </section>
          <section aria-labelledby="method">
            <h2 id="method" className="text-d3">
              Method
            </h2>
            <ol className="mt-6 max-w-[64ch] border-t">
              {recipe.steps.map((step, i) => (
                <li key={i} className="grid grid-cols-[2.5rem_minmax(0,1fr)] border-b py-6 text-lg leading-relaxed">
                  <span className="text-gold-ink tabular-nums">{i + 1}</span>
                  <p>{step}</p>
                </li>
              ))}
            </ol>
            {recipe.note && (
              <p className="mt-8 max-w-[60ch] text-lg text-muted-foreground">
                <span className="font-medium text-foreground">Note:</span> {recipe.note}
              </p>
            )}
            {product && (
              <aside aria-label="The honey for this" className="relative mt-10 flex max-w-xl items-center gap-5 rounded-lg border p-4 md:gap-6">
                <div className="relative aspect-4/5 w-24 shrink-0 overflow-hidden rounded-sm bg-ivory">
                  <Photo src={product.images[0]?.src ?? ""} alt="" sizes="96px" />
                </div>
                <div>
                  <h3 className="text-d4">{product.name}</h3>
                  <p className="mt-1 text-[0.9375rem] text-muted-foreground">{product.summary}</p>
                  <Link href={`/shop/${product.slug}`} className="textlink cover-link mt-2 inline-block text-[0.9375rem]">
                    From {money(product.fromCents)}
                  </Link>
                </div>
              </aside>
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
