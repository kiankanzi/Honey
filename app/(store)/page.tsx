import type { Metadata } from "next";
import Link from "next/link";
import { CollectionIndex, type Collection } from "@/components/store/collection-index";
import { HeroShelf } from "@/components/store/hero-shelf";
import { NewsletterForm } from "@/components/store/newsletter-form";
import { Photo } from "@/components/store/photo";
import { ProductCard } from "@/components/store/product-card";
import { SeasonalOffer } from "@/components/store/seasonal-offer";
import { ArticleRow, RecipeCard, recipeMeta } from "@/components/store/story-cards";
import { Button } from "@/components/ui/button";
import { toCard } from "@/lib/card";
import { getCatalog } from "@/lib/data/catalog";
import { getArticles, getRecipes } from "@/lib/data/editorial";
import { money, plural } from "@/lib/format";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: site.title },
  description: site.description,
  alternates: { canonical: "/" },
};

const steps = [
  {
    title: "Harvest",
    body: "Frames come out once the bees have sealed them with wax. That seal is their way of saying the honey is dry enough to keep.",
    image: "/images/hive-frame.webp",
    alt: "A hand lifting a frame out of an open wooden hive",
    shape: "md:aspect-4/5",
  },
  {
    title: "Spin and strain",
    body: "The caps are cut, the frames are spun, and the honey runs through a coarse mesh. Wax stays behind. Pollen goes through.",
    image: "/images/honey-ribbon.webp",
    alt: "Honey folding over itself as it pours",
    shape: "md:aspect-square",
  },
  {
    title: "Check",
    body: "Each batch is tasted, tested for water content and matched against the colour scale before it gets a name.",
    image: "/images/comb-macro.webp",
    alt: "Light shining through cells of honeycomb",
    shape: "md:aspect-4/5",
  },
  {
    title: "Jar",
    body: "Glass jars and wooden lids, filled at room temperature by hand. Then it waits on a dark shelf until you order it.",
    image: "/images/jar-chestnut.webp",
    alt: "A finished jar of HIVEN chestnut honey",
    shape: "md:aspect-square",
  },
];

export default async function HomePage() {
  const [catalog, recipes, articles] = await Promise.all([getCatalog(), getRecipes(), getArticles()]);
  const bySlug = (slug: string) => catalog.find((p) => p.slug === slug);
  const from = (slug: string) => {
    const p = bySlug(slug);
    return p ? (p.inStock ? `From ${money(p.fromCents)}` : "Sold out for now") : "";
  };
  const gifts = catalog.filter((p) => p.category.slug === "gift-sets");

  const collections: Collection[] = [
    { href: "/shop/wildflower-raw-honey", name: "Wildflower honey", line: from("wildflower-raw-honey"), image: "/images/meadow.webp", alt: "" },
    { href: "/shop/acacia-honey", name: "Acacia honey", line: from("acacia-honey"), image: "/images/acacia-blossom.webp", alt: "" },
    { href: "/shop/lavender-honey", name: "Lavender honey", line: from("lavender-honey"), image: "/images/lavender.webp", alt: "" },
    { href: "/shop?category=honeycomb", name: "Raw honeycomb", line: from("raw-honeycomb"), image: "/images/honeycomb.webp", alt: "" },
    { href: "/shop?category=bee-products", name: "Bee pollen", line: from("bee-pollen"), image: "/images/pollen-bowl.webp", alt: "" },
    { href: "/gift-sets", name: "Honey gift sets", line: plural(gifts.length, "set"), image: "/images/gift-box.webp", alt: "" },
  ];

  const best = catalog.filter((p) => p.inStock && p.category.slug !== "gift-sets").slice(0, 4);
  const seasonal = catalog.find((p) => p.isSeasonal);
  const lead = recipes.find((r) => r.featured) ?? recipes[0];
  const moreRecipes = recipes.filter((r) => r.id !== lead?.id).slice(0, 3);

  return (
    <>
      <section data-forest-hero className="overflow-hidden bg-forest text-cream">
        <div className="shell grid gap-x-12 gap-y-7 pt-10 pb-12 md:pt-16 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)] lg:items-end lg:pt-[clamp(2.5rem,9svh,6rem)] lg:pb-[clamp(2.5rem,7svh,5rem)]">
          <h1 className="max-w-[11ch] text-d1">Honey, from light to dark</h1>
          <div className="on-forest max-w-md lg:pb-2">
            <p className="text-lg leading-relaxed text-pretty">
              Every jar tastes of what was in flower. Ours run from pale acacia to near-black forest honey, and each one
              is marked with its place on the colour scale.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/shop">Shop the collection</Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/our-story">Our story</Link>
              </Button>
            </div>
          </div>
        </div>
        <HeroShelf products={catalog} />
      </section>

      <section className="section shell" aria-labelledby="collections">
        <h2 id="collections" className="mb-8 max-w-[20ch] text-d2 md:mb-12">
          Start with what you like
        </h2>
        <CollectionIndex items={collections} />
      </section>

      <section className="shell pb-[clamp(3.5rem,2.25rem+4.5vw,7rem)]" aria-labelledby="best">
        <div className="mb-8 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2 md:mb-10">
          <h2 id="best" className="text-d2">
            Best sellers
          </h2>
          <Link href="/shop" className="textlink">
            See all {catalog.length} products
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:grid-cols-4">
          {best.map((p) => (
            <ProductCard key={p.id} product={toCard(p)} />
          ))}
        </div>
      </section>

      <section aria-labelledby="story" className="on-forest">
        <div className="grid lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <div className="relative aspect-4/3 lg:aspect-auto lg:min-h-[42rem]">
            <Photo src="/images/beekeeper.webp" alt="A beekeeper in a veil working at a row of white hives" sizes="(min-width: 1024px) 58vw, 100vw" />
          </div>
          <div className="flex flex-col justify-center px-5 py-14 md:px-8 lg:px-16 lg:py-24 xl:pe-24">
            <h2 id="story" className="text-d2">
              We don&rsquo;t blend the differences out
            </h2>
            <p className="mt-6 max-w-[48ch] text-lg leading-relaxed text-muted-foreground">
              A lot of supermarket honey is mixed until every jar tastes the same. We&rsquo;d rather you noticed that June
              tastes different from August, and that the hives by the wood give you something the meadow never will.
            </p>
            <p className="mt-4 max-w-[48ch] text-lg leading-relaxed text-muted-foreground">
              So each honey stays separate, from the frame to the jar.
            </p>
            <Button asChild variant="outline" className="mt-8 self-start">
              <Link href="/our-story">Read our story</Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="section shell" aria-labelledby="journey">
        <div className="mb-10 grid gap-4 md:mb-14 lg:grid-cols-12">
          <h2 id="journey" className="text-d2 lg:col-span-6">
            From hive to home
          </h2>
          <p className="max-w-[50ch] text-lg text-muted-foreground lg:col-span-5 lg:col-start-8 lg:pt-3">
            Four steps, and most of the skill is in knowing when to leave the honey alone.
          </p>
        </div>
        <ol className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 md:mx-0 md:grid md:grid-cols-4 md:gap-6 md:overflow-visible md:px-0 lg:gap-8">
          {steps.map((s, i) => (
            <li key={s.title} className="w-[74vw] max-w-80 shrink-0 snap-center md:w-auto md:max-w-none md:even:pt-16 lg:even:pt-24">
              <div className={`relative overflow-hidden rounded-sm bg-ivory max-md:aspect-4/5 ${s.shape}`}>
                <Photo src={s.image} alt={s.alt} sizes="(min-width: 768px) 24vw, 74vw" />
              </div>
              <h3 className="mt-5 flex items-baseline gap-3 text-d4">
                <span className="font-sans text-base text-gold-ink tabular-nums">{i + 1}</span>
                {s.title}
              </h3>
              <p className="mt-2 text-[0.9375rem] leading-relaxed text-muted-foreground">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      {seasonal && <SeasonalOffer product={seasonal} />}

      {lead && (
        <section className="section shell" aria-labelledby="recipes">
          <div className="grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
            <article className="relative">
              <div className="relative aspect-4/3 overflow-hidden rounded-sm bg-ivory lg:aspect-5/4">
                <Photo src={lead.cover.src} alt={lead.cover.alt} sizes="(min-width: 1024px) 52rem, 100vw" />
              </div>
              <h3 className="mt-5 text-d3">
                <Link href={`/recipes/${lead.slug}`} className="cover-link decoration-1 underline-offset-4 hover:underline">
                  {lead.title}
                </Link>
              </h3>
              <p className="mt-2 max-w-[56ch] text-muted-foreground">{lead.excerpt}</p>
            </article>
            <div className="flex flex-col max-lg:order-first">
              <h2 id="recipes" className="text-d2">
                What to do with it
              </h2>
              <p className="mt-4 max-w-[44ch] text-lg text-muted-foreground">
                Honey is an ingredient before it&rsquo;s a spread. These are the recipes we cook on ordinary days.
              </p>
              <ul className="mt-8 border-t max-lg:hidden">
                {moreRecipes.map((r) => (
                  <li key={r.id} className="relative flex items-center gap-5 border-b py-4">
                    <div className="relative size-22 shrink-0 overflow-hidden rounded-sm bg-ivory">
                      <Photo src={r.cover.src} alt="" sizes="88px" />
                    </div>
                    <div>
                      <h3 className="text-d4">
                        <Link href={`/recipes/${r.slug}`} className="cover-link decoration-1 underline-offset-4 hover:underline">
                          {r.title}
                        </Link>
                      </h3>
                      <p className="mt-1 text-sm text-muted-foreground">{recipeMeta(r)}</p>
                    </div>
                  </li>
                ))}
              </ul>
              <Button asChild variant="outline" className="mt-8 self-start max-lg:hidden">
                <Link href="/recipes">All recipes</Link>
              </Button>
            </div>
            <div className="grid grid-cols-2 gap-4 lg:hidden">
              {moreRecipes.slice(0, 2).map((r) => (
                <RecipeCard key={r.id} recipe={r} sizes="50vw" />
              ))}
              <Button asChild variant="outline" className="col-span-2">
                <Link href="/recipes">All recipes</Link>
              </Button>
            </div>
          </div>
        </section>
      )}

      <section className="shell pb-[clamp(3.5rem,2.25rem+4.5vw,7rem)]" aria-labelledby="journal">
        <div className="grid gap-x-16 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
          <div className="mb-6 lg:mb-0">
            <h2 id="journal" className="text-d2">
              From the journal
            </h2>
            <p className="mt-4 max-w-[36ch] text-muted-foreground">
              Short pieces on bees, tasting, and keeping honey well.
            </p>
            <Link href="/journal" className="textlink mt-6 inline-block">
              Read the journal
            </Link>
          </div>
          <div className="divide-y border-y">
            {articles.slice(0, 3).map((a) => (
              <ArticleRow key={a.id} article={a} />
            ))}
          </div>
        </div>
      </section>

      <section data-home-letter aria-labelledby="letter" className="bg-ivory">
        <div className="shell grid items-center gap-x-16 gap-y-6 py-14 md:py-20 lg:grid-cols-2">
          <div>
            <h2 id="letter" className="text-d2">
              Know when a batch is ready
            </h2>
            <p className="mt-3 max-w-[46ch] text-lg text-muted-foreground">
              Some honeys come once a year and go within weeks. Leave your email and we&rsquo;ll tell you first.
            </p>
          </div>
          <NewsletterForm id="home-news" className="w-full max-w-lg lg:justify-self-end" />
        </div>
      </section>
    </>
  );
}
