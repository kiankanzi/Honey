import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Cook } from "@/components/store/cook";
import { Edge } from "@/components/store/edge";
import { Link } from "@/components/store/lang";
import { HoneyUsed } from "@/components/store/meals";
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
import { cn } from "@/lib/utils";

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
    [t("آماده‌سازی", "Prep"), minutes(lang, recipe.prepMinutes)],
    [t("پخت", "Cook"), recipe.cookMinutes ? minutes(lang, recipe.cookMinutes) : t("ندارد", "None")],
    [t("برای", "Serves"), recipe.serves],
    [t("سختی", "Difficulty"), difficulty(lang, recipe.difficulty)],
  ];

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
        <header className="relative mt-[calc(var(--header-h)*-1)] bg-wax pt-[calc(var(--header-h)+0.75rem)] lg:pt-[calc(var(--header-h)+1.25rem)]">
          <div className="shell">
            <Crumbs trail={[{ href: "/recipes", label: t("آشپزی", "Recipes") }]} current={recipe.title} />
          </div>
          <div className="shell grid items-center gap-x-12 gap-y-8 pt-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:pt-2">
            <div className="relative z-11 lg:pb-32">
              <h1 className="rise text-d1 lg:text-[clamp(3rem,5vw,5rem)] lg:leading-[1.25] lg:ltr:leading-[1.02]">{recipe.title}</h1>
              <p className="rise mt-4 max-w-[46ch] text-lg text-pretty text-muted-foreground [--i:1]">{recipe.excerpt}</p>
              <dl className="rise mt-7 grid max-w-xl grid-cols-2 gap-x-8 gap-y-4 [--i:2] sm:grid-cols-[repeat(4,auto)] sm:justify-between">
                {facts.map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-[0.9375rem] text-muted-foreground">{k}</dt>
                    <dd className="heading text-d4 leading-snug!">{v}</dd>
                  </div>
                ))}
              </dl>
              <Cook title={recipe.title} steps={recipe.steps} ingredients={recipe.ingredients} className="rise mt-8 [--i:3] max-sm:w-full" />
            </div>
            {/* The plate stands over the edge of the cloth. */}
            <div className="relative z-11 mx-auto w-[92%] max-w-[44rem] lg:-mb-24 lg:w-[112%] lg:max-w-none lg:-ms-[4%]">
              <div className="aspect-square rounded-full bg-milk p-[3%] shadow-[0_60px_90px_-60px_rgb(51_32_15/0.65),0_12px_30px_-16px_rgb(51_32_15/0.35)]">
                <div className="relative size-full overflow-hidden rounded-full bg-muted">
                  <Photo src={recipe.cover.src} alt={recipe.cover.alt} loading="eager" fetchPriority="high" quality={85} sizes="(min-width: 1024px) 46rem, 92vw" className="settle-in" />
                </div>
              </div>
            </div>
          </div>
          <div aria-hidden className="h-10 lg:h-0" />
          <Edge shape="lean" className="text-background" />
        </header>

        <div className="shell grid gap-x-16 gap-y-14 pt-12 pb-20 md:pt-20 md:pb-28 lg:grid-cols-[25rem_minmax(0,1fr)] lg:pt-40 xl:gap-x-28">
          <section aria-labelledby="ingredients" className="leaf bg-milk px-7 pt-9 pb-8 shadow-[0_40px_60px_-50px_rgb(51_32_15/0.5)] md:px-9 md:pt-11 lg:sticky lg:top-28 lg:self-start">
            <h2 id="ingredients" className="text-d3">
              {t("مواد لازم", "Ingredients")}
            </h2>
            {recipe.ingredients.map((g, i) => (
              <div key={i} className="mt-5">
                {g.title && <h3 className="mb-1 font-sans text-base font-medium">{g.title}</h3>}
                <ul>
                  {g.items.map((item) => (
                    <li key={item}>
                      <label className="group flex cursor-pointer items-start gap-3 py-2 transition-colors duration-300 has-checked:text-muted-foreground has-checked:line-through">
                        <input
                          type="checkbox"
                          className="mt-1 size-5 shrink-0 cursor-pointer appearance-none rounded-[14%_50%_50%_50%] border-[1.5px] border-amber-ink/50 transition-[background-color,border-color,rotate] duration-400 ease-settle checked:rotate-45 checked:border-honey checked:bg-honey"
                        />
                        {item}
                      </label>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            {product && <HoneyUsed product={toCard(product)} className="-mx-3 mt-6 bg-muted" />}
          </section>
          <section aria-labelledby="method">
            <h2 id="method" className="text-d2">
              {t("طرز تهیه", "Method")}
            </h2>
            <Steps steps={recipe.steps} />
            {recipe.note && (
              <p className="mt-6 max-w-[38rem] text-lg text-pretty text-muted-foreground md:ms-28">
                <span className="font-semibold text-foreground">{t("یک نکته: ", "Note: ")}</span>
                {recipe.note}
              </p>
            )}
          </section>
        </div>
      </article>

      <section aria-labelledby="more" className="shell pb-24 md:pb-36">
        <div className="mb-8 flex flex-wrap items-baseline justify-between gap-4 md:mb-12">
          <h2 id="more" className="text-d2">
            {t("بعدش چه بپزیم؟", "Cook next")}
          </h2>
          <Link href="/recipes" className="textlink py-1 text-lg">
            {t("همهٔ دستورها", "All recipes")}
          </Link>
        </div>
        <ul className="grid grid-cols-2 gap-x-5 gap-y-10 md:gap-x-14 lg:grid-cols-3">
          {related.map((r, i) => (
            <li key={r.id} className={cn(i === 1 && "mt-10 -mb-10 md:mt-20 md:-mb-20", i === 2 && "max-lg:hidden")}>
              <RecipeCard recipe={r} />
            </li>
          ))}
        </ul>
        <div aria-hidden className="h-10 md:h-20" />
      </section>
    </>
  );
}
