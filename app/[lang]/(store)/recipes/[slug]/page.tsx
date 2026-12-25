import { ChefHat, Check, Flame, Timer, Users } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Cook } from "@/components/store/cook";
import { SectionHead } from "@/components/store/heading";
import { HoneyUsed } from "@/components/store/honey-used";
import { Crumbs } from "@/components/store/page-header";
import { Photo } from "@/components/store/photo";
import { ArticleSkeleton } from "@/components/store/skeletons";
import { Steps } from "@/components/store/steps";
import { RecipeCard } from "@/components/store/story-cards";
import { toCard } from "@/lib/card";
import { getProduct } from "@/lib/data/catalog";
import { getRecipes } from "@/lib/data/editorial";
import { difficulty } from "@/lib/editorial";
import { minutes } from "@/lib/format";
import { two } from "@/lib/i18n";
import { pageLang } from "@/lib/lang";
import { pageMeta } from "@/lib/meta";
import { site } from "@/lib/site";

export async function generateStaticParams() {
  return (await getRecipes(await pageLang())).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/recipes/[slug]">): Promise<Metadata> {
  const lang = await pageLang();
  const { slug } = await params;
  const recipe = (await getRecipes(lang)).find((r) => r.slug === slug);
  if (!recipe) return { title: two(lang)("این دستور پیدا نشد", "Recipe not found") };
  return pageMeta(lang, `/recipes/${recipe.slug}`, recipe.title, recipe.excerpt, recipe.cover.src);
}

export default function RecipePage(props: PageProps<"/[lang]/recipes/[slug]">) {
  return (
    <Suspense fallback={<ArticleSkeleton />}>
      <Recipe params={props.params} />
    </Suspense>
  );
}

async function Recipe({ params }: Pick<PageProps<"/[lang]/recipes/[slug]">, "params">) {
  const lang = await pageLang();
  const t = two(lang);
  const { slug } = await params;
  const recipes = await getRecipes(lang);
  const recipe = recipes.find((r) => r.slug === slug);
  if (!recipe) notFound();
  const product = recipe.productSlug ? await getProduct(lang, recipe.productSlug) : null;
  // Starts from the one after this, so neighbouring pages suggest different things.
  const at = recipes.indexOf(recipe);
  const others = [...recipes.slice(at + 1), ...recipes.slice(0, at)];
  const related = [...others.filter((r) => r.category === recipe.category), ...others.filter((r) => r.category !== recipe.category)].slice(0, 3);

  const facts = [
    [t("آماده‌سازی", "Prep"), minutes(lang, recipe.prepMinutes), Timer],
    [t("پخت", "Cook"), recipe.cookMinutes ? minutes(lang, recipe.cookMinutes) : t("ندارد", "None"), Flame],
    [t("برای", "Serves"), recipe.serves, Users],
    [t("سختی", "Difficulty"), difficulty(lang, recipe.difficulty), ChefHat],
  ] as const;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Recipe",
    name: recipe.title,
    description: recipe.excerpt,
    image: [new URL(recipe.cover.src, site.url).href],
    recipeCategory: recipe.categoryName,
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
        <header className="shell pt-5 pb-8 md:pt-8">
          <Crumbs trail={[{ href: "/recipes", label: t("آشپزی", "Recipes") }]} current={recipe.title} />
          <div className="mt-4 grid grid-cols-[minmax(0,1fr)] items-center gap-x-12 gap-y-6 lg:grid-cols-2">
            <div className="max-lg:order-last">
              <h1 className="rise underlined text-d1">{recipe.title}</h1>
              <p className="rise mt-5 max-w-[50ch] text-[1.0625rem] text-pretty text-muted-foreground" style={{ "--i": 1 } as React.CSSProperties}>
                {recipe.excerpt}
              </p>
              <dl className="rise mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-4" style={{ "--i": 2 } as React.CSSProperties}>
                {facts.map(([k, v, Icon]) => (
                  <div key={k} className="panel rounded-xl! p-3.5">
                    <dt className="flex items-center gap-1.5 text-sm text-muted-foreground">
                      <Icon aria-hidden className="size-4 text-brand" strokeWidth={2} />
                      {k}
                    </dt>
                    <dd className="mt-1 leading-snug font-bold">{v}</dd>
                  </div>
                ))}
              </dl>
              <Cook title={recipe.title} steps={recipe.steps} ingredients={recipe.ingredients} className="rise mt-6 [--i:3] max-sm:w-full" />
            </div>
            <div className="panel rise p-2.5 shadow-floating!" style={{ "--i": 2 } as React.CSSProperties}>
              <div className="relative aspect-[1.4] overflow-hidden rounded-md bg-muted lg:aspect-[1.2]">
                <Photo src={recipe.cover.src} alt={recipe.cover.alt} loading="eager" fetchPriority="high" quality={85} sizes="(min-width: 1024px) 40rem, 100vw" />
              </div>
            </div>
          </div>
        </header>

        <div className="shell section grid grid-cols-[minmax(0,1fr)] items-start gap-x-8 gap-y-10 lg:grid-cols-[23rem_minmax(0,1fr)] lg:gap-x-12">
          <section aria-labelledby="ingredients" className="under-header panel p-5 max-lg:static! md:p-6">
            <h2 id="ingredients" className="text-d3">
              {t("مواد لازم", "Ingredients")}
            </h2>
            {recipe.ingredients.map((g, i) => (
              <div key={i} className="mt-3">
                {g.title && <h3 className="mb-1 text-base font-bold!">{g.title}</h3>}
                <ul>
                  {g.items.map((item) => (
                    <li key={item}>
                      <label className="group flex cursor-pointer items-start gap-3 py-2 transition-colors duration-300 has-checked:text-muted-foreground has-checked:line-through">
                        <span className="relative mt-1 grid size-5.5 shrink-0 place-items-center">
                          <input type="checkbox" className="absolute inset-0 cursor-pointer appearance-none rounded-[7px] border border-input bg-white transition-colors duration-300 checked:border-primary checked:bg-primary" />
                          <Check aria-hidden className="pointer-events-none relative size-3.5 opacity-0 transition-opacity duration-200 group-has-checked:opacity-100" strokeWidth={3} />
                        </span>
                        {item}
                      </label>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            {product && <HoneyUsed product={toCard(product)} className="mt-4" />}
          </section>
          <section aria-labelledby="method">
            <h2 id="method" className="underlined text-d2">
              {t("طرز تهیه", "Method")}
            </h2>
            <Steps lang={lang} steps={recipe.steps} />
            {recipe.note && (
              <p className="mt-4 ms-[3.5rem] rounded-xl bg-secondary p-4 text-pretty text-secondary-foreground md:ms-16 md:p-5">
                <span className="font-bold">{t("یک نکته: ", "Note: ")}</span>
                {recipe.note}
              </p>
            )}
          </section>
        </div>
      </article>

      <section aria-labelledby="more" className="shell section pt-0!">
        <SectionHead id="more" title={t("بعدش چه بپزیم؟", "Cook next")} more={{ href: "/recipes", label: t("همهٔ دستورها", "All recipes") }} />
        <ul className="no-scrollbar -mx-4 -my-3 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 py-3 md:mx-0 md:grid md:snap-none md:grid-cols-3 md:gap-5 md:overflow-visible md:px-0">
          {related.map((r) => (
            <li key={r.id} className="w-[82%] shrink-0 snap-center md:w-auto">
              <RecipeCard recipe={r} />
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
