import type { Metadata } from "next";
import Link from "next/link";
import { CollectionIndex, type Collection } from "@/components/store/collection-index";
import { HiveToJar, type Step } from "@/components/store/hive-to-jar";
import { HomeFinder } from "@/components/store/home-finder";
import { HomeHero } from "@/components/store/home-hero";
import { Meals } from "@/components/store/meals";
import { NewsletterForm } from "@/components/store/newsletter-form";
import { Origins } from "@/components/store/origins";
import { ProductCard } from "@/components/store/product-card";
import { SeasonalOffer } from "@/components/store/seasonal-offer";
import { ArticleCard, ArticleRow } from "@/components/store/story-cards";
import { toCard } from "@/lib/card";
import { cn } from "@/lib/utils";
import { getCatalog } from "@/lib/data/catalog";
import { getArticles, getRecipes } from "@/lib/data/editorial";
import { getFinderHoneys } from "@/lib/data/finder";
import { toMeal, toPlaces } from "@/lib/data/story";
import { money, plural } from "@/lib/format";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: site.title },
  description: site.description,
  alternates: { canonical: "/" },
};

const steps: Step[] = [
  {
    title: "Harvest",
    body: "Frames come out once the bees have sealed them with wax. That seal is their way of saying the honey is dry enough to keep.",
    image: "/images/hive-frame.webp",
    alt: "A hand lifting a frame out of an open wooden hive",
  },
  {
    title: "Spin and strain",
    body: "The caps are cut, the frames are spun, and the honey runs through a coarse mesh. Wax stays behind. Pollen goes through.",
    image: "/images/honey-ribbon.webp",
    alt: "Honey folding over itself as it pours",
  },
  {
    title: "Check",
    body: "Each batch is tasted, tested for water content and matched against the colour scale before it gets a name.",
    image: "/images/comb-macro.webp",
    alt: "Light shining through cells of honeycomb",
  },
  {
    title: "Jar",
    body: "Glass jars and wooden lids, filled at room temperature by hand. Then it waits on a dark shelf until you order it.",
    image: "/images/jar-glow.webp",
    alt: "A filled jar of HIVEN honey with light coming through it",
  },
];

export default async function HomePage() {
  const [catalog, honeys, recipes, articles] = await Promise.all([getCatalog(), getFinderHoneys(), getRecipes(), getArticles()]);
  const from = (slug: string) => {
    const p = catalog.find((x) => x.slug === slug);
    return p ? (p.inStock ? `From ${money(p.fromCents)}` : "Sold out for now") : "";
  };
  const gifts = catalog.filter((p) => p.category.slug === "gift-sets");

  const collections: Collection[] = [
    { href: "/shop/wildflower-raw-honey", name: "Wildflower honey", line: from("wildflower-raw-honey"), image: "/images/meadow.webp" },
    { href: "/shop/acacia-honey", name: "Acacia honey", line: from("acacia-honey"), image: "/images/acacia-blossom.webp" },
    { href: "/shop/lavender-honey", name: "Lavender honey", line: from("lavender-honey"), image: "/images/lavender.webp" },
    { href: "/shop?category=honeycomb", name: "Raw honeycomb", line: from("raw-honeycomb"), image: "/images/honeycomb.webp" },
    { href: "/shop?category=bee-products", name: "Bee pollen", line: from("bee-pollen"), image: "/images/pollen-bowl.webp" },
    { href: "/gift-sets", name: "Honey gift sets", line: plural(gifts.length, "set"), image: "/images/gift-box.webp" },
  ];

  const best = catalog.filter((p) => p.inStock && p.category.slug !== "gift-sets").slice(0, 4);
  const seasonal = catalog.find((p) => p.isSeasonal);
  const places = toPlaces(catalog);
  const [lead, ...more] = articles;
  const start = Math.max(0, honeys.findIndex((h) => h.card.slug === "wildflower-raw-honey"));

  return (
    <>
      {honeys.length > 1 && <HomeHero honeys={honeys.map((h) => h.card)} start={start} />}

      {honeys.length > 1 && <HomeFinder honeys={honeys} />}

      <section className="bg-ivory" aria-labelledby="best">
        <div className="shell section">
          <div className="mb-7 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2 md:mb-10">
            <h2 id="best" className="text-d2">
              Best sellers
            </h2>
            <Link href="/shop" className="textlink">
              See all {catalog.length} products
            </Link>
          </div>
          <ul className="no-scrollbar -mx-5 flex snap-x scroll-px-5 gap-4 overflow-x-auto px-5 md:mx-0 md:grid md:grid-cols-2 md:gap-6 md:overflow-visible md:px-0 lg:grid-cols-4">
            {best.map((p) => (
              <li key={p.id} className="grid w-[68vw] max-w-72 shrink-0 snap-start md:w-auto md:max-w-none">
                <ProductCard product={toCard(p)} sizes="(min-width: 1024px) 20rem, (min-width: 768px) 45vw, 68vw" />
              </li>
            ))}
          </ul>
          <h2 className="mt-14 mb-5 text-d3 md:mt-20 md:mb-7">Or start with the kind you like</h2>
          <CollectionIndex items={collections} />
        </div>
      </section>

      {places.length > 1 && (
        <section aria-labelledby="story" className="shell section">
          <div className="mb-8 grid gap-x-16 gap-y-4 md:mb-12 lg:grid-cols-12 lg:items-end">
            <h2 id="story" className="max-w-[16ch] text-d2 lg:col-span-6">
              We don&rsquo;t blend the differences out
            </h2>
            <div className="lg:col-span-5 lg:col-start-8">
              <p className="max-w-[52ch] text-lg leading-relaxed text-pretty text-muted-foreground">
                June tastes different from August, and the hives by the wood give you something the meadow never will. So
                each honey stays separate, from the frame to the jar.
              </p>
              <Link href="/our-story" className="textlink mt-4 inline-block py-1">
                Read our story
              </Link>
            </div>
          </div>
          <Origins places={places} />
        </section>
      )}

      <section aria-labelledby="journey" className="on-forest">
        <div className="shell section">
          <HiveToJar
            steps={steps}
            title="From hive to home"
            intro="Four steps, and most of the skill is in knowing when to leave the honey alone."
          />
        </div>
      </section>

      {recipes.length > 0 && (
        <section className="section shell" aria-labelledby="recipes">
          <div className="mb-6 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2 md:mb-8">
            <h2 id="recipes" className="text-d2">
              What are you making?
            </h2>
            <Link href="/recipes" className="textlink">
              All {recipes.length} recipes
            </Link>
          </div>
          <Meals recipes={recipes.map((r) => toMeal(r, catalog))} />
        </section>
      )}

      {seasonal && <SeasonalOffer product={seasonal} catalog={catalog} />}

      {lead && (
        <section className="section shell" aria-labelledby="journal">
          <div className="mb-7 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2 md:mb-10">
            <h2 id="journal" className="text-d2">
              From the journal
            </h2>
            <Link href="/journal" className="textlink">
              Read the journal
            </Link>
          </div>
          <div className="grid gap-x-14 gap-y-4 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
            <ArticleCard article={lead} />
            <div className="divide-y max-lg:border-t lg:-mt-6">
              {more.slice(0, 3).map((a, i) => (
                <div key={a.id} className={cn(i > 0 && "max-md:hidden")}>
                  <ArticleRow article={a} compact />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <section data-home-letter aria-labelledby="letter" className="bg-gold [--destructive:#6b1c10]">
        <div className="shell grid items-center gap-x-16 gap-y-6 py-14 md:py-20 lg:grid-cols-2">
          <div>
            <h2 id="letter" className="text-d2">
              Know when a batch is ready
            </h2>
            <p className="mt-3 max-w-[46ch] text-lg">
              Some honeys come once a year and go within weeks. Leave your email and we&rsquo;ll tell you first.
            </p>
          </div>
          <NewsletterForm id="home-news" className="w-full max-w-lg lg:justify-self-end" />
        </div>
      </section>
    </>
  );
}
