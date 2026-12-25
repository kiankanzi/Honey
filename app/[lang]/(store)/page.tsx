import type { Metadata } from "next";
import { CollectionIndex, type Collection } from "@/components/store/collection-index";
import { Edge } from "@/components/store/edge";
import { HomeFinder } from "@/components/store/home-finder";
import { HomeHero } from "@/components/store/home-hero";
import { HomeShades } from "@/components/store/home-shades";
import { HomeStory, type Step } from "@/components/store/home-story";
import { HomeStream } from "@/components/store/home-stream";
import { JournalList } from "@/components/store/journal-list";
import { Link } from "@/components/store/lang";
import { Meals } from "@/components/store/meals";
import { SeasonalOffer } from "@/components/store/seasonal-offer";
import { toCard } from "@/lib/card";
import { getCatalog } from "@/lib/data/catalog";
import { getArticles, getRecipes } from "@/lib/data/editorial";
import { getFinderHoneys } from "@/lib/data/finder";
import { toMeal } from "@/lib/data/story";
import { count, money } from "@/lib/format";
import { cutoutFor } from "@/lib/honey";
import { number, two, type Both } from "@/lib/i18n";
import { pageLang } from "@/lib/lang";
import { pageMeta } from "@/lib/meta";
import { site } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await pageLang();
  return { ...pageMeta(lang, "/", site.title[lang], site.description[lang]), title: { absolute: site.title[lang] } };
}

const steps: { title: Both; body: Both; image: string; alt: Both }[] = [
  {
    title: { fa: "برداشت", en: "Harvest" },
    body: {
      fa: "قاب‌ها وقتی بیرون می‌آیند که زنبورها رویشان را با موم بسته باشند. این موم یعنی عسل آن‌قدر خشک شده که می‌ماند.",
      en: "Frames come out once the bees have sealed them with wax. That seal is their way of saying the honey is dry enough to keep.",
    },
    image: "/images/hive-frame.webp",
    alt: { fa: "دستی که قابی را از کندوی چوبی باز بیرون می‌آورد", en: "A hand lifting a frame out of an open wooden hive" },
  },
  {
    title: { fa: "جدا کردن و صاف کردن", en: "Spin and strain" },
    body: {
      fa: "در موم‌ها را برمی‌داریم، قاب‌ها را می‌چرخانیم و عسل از توری درشت رد می‌شود. موم پشت توری می‌ماند و گرده همراه عسل می‌رود.",
      en: "The caps are cut, the frames are spun, and the honey runs through a coarse mesh. Wax stays behind. Pollen goes through.",
    },
    image: "/images/fa/flow.webp",
    alt: { fa: "عسل روان از نزدیک", en: "Flowing honey seen up close" },
  },
  {
    title: { fa: "چشیدن و سنجیدن", en: "Check" },
    body: {
      fa: "هر برداشت را می‌چشیم، رطوبتش را اندازه می‌گیریم و رنگش را با مقیاس می‌سنجیم. بعد از این‌هاست که نام می‌گیرد.",
      en: "Each batch is tasted, tested for water content and matched against the colour scale before it gets a name.",
    },
    image: "/images/comb-macro.webp",
    alt: { fa: "نور که از خانه‌های شان عسل می‌گذرد", en: "Light shining through cells of honeycomb" },
  },
  {
    title: { fa: "شیشه", en: "Jar" },
    body: {
      fa: "شیشه و درِ چوبی، پرشده با دست در دمای اتاق. بعد در قفسه‌ای تاریک می‌ماند تا سفارش شما برسد.",
      en: "Glass jars and wooden lids, filled at room temperature by hand. Then it waits on a dark shelf until you order it.",
    },
    image: "/images/jar-glow.webp",
    alt: { fa: "شیشهٔ پر از عسل که نور از آن می‌گذرد", en: "A filled jar of honey with light coming through it" },
  },
];

export default async function HomePage() {
  const lang = await pageLang();
  const t = two(lang);
  const [catalog, honeys, recipes, articles] = await Promise.all([getCatalog(lang), getFinderHoneys(lang), getRecipes(lang), getArticles(lang)]);

  const of = (slug: string) => catalog.find((p) => p.slug === slug);
  const from = (slug: string) => {
    const p = of(slug);
    return !p ? "" : p.inStock ? t(`از ${money(lang, p.from)}`, `From ${money(lang, p.from)}`) : t("فعلاً تمام شده", "Sold out for now");
  };
  const gifts = catalog.filter((p) => p.category.slug === "gift-sets");
  const collections: Collection[] = [
    { href: "/shop?category=honeycomb", name: t("شانهٔ عسل", "Raw honeycomb"), line: from("raw-honeycomb"), image: "/images/honeycomb.webp" },
    { href: "/shop?category=floral-honey", name: t("عسل تک‌گل", "Single-flower honey"), line: from("acacia-honey"), image: "/images/acacia-blossom.webp" },
    { href: "/shop?category=raw-honey", name: t("عسل خام", "Raw honey"), line: from("wildflower-raw-honey"), image: "/images/meadow.webp" },
    { href: "/gift-sets", name: t("بسته‌های هدیه", "Gift sets"), line: count(lang, gifts.length, "بسته", "set"), image: "/images/fa/set-tasting.webp" },
    { href: "/shop?category=bee-products", name: t("فراورده‌های کندو", "From the hive"), line: from("bee-pollen"), image: "/images/pollen-bowl.webp" },
    { href: "/shop/lavender-honey", name: t("عسل اسطوخودوس", "Lavender honey"), line: from("lavender-honey"), image: "/images/lavender.webp" },
  ].filter((c) => c.line);

  // The shop's own order, with the jars that have a clear photo first.
  const best = catalog
    .filter((p) => p.inStock && p.category.slug !== "gift-sets")
    .sort((a, b) => Number(!!cutoutFor(b.slug)) - Number(!!cutoutFor(a.slug)))
    .slice(0, 3);
  const seasonal = catalog.find((p) => p.isSeasonal);
  const start = Math.max(0, honeys.findIndex((h) => h.card.slug === "wildflower-raw-honey"));

  return (
    <>
      <HomeHero />
      <section aria-labelledby="best" className="relative -mt-[clamp(2.75rem,8vw,7.5rem)]">
        <HomeStream products={best.map(toCard)} total={catalog.length} />
      </section>

      {honeys.length > 1 && <HomeShades honeys={honeys} start={start} />}
      {honeys.length > 1 && <HomeFinder honeys={honeys} />}

      <section aria-labelledby="collections" className="shell pt-[clamp(2rem,5vw,5rem)] pb-[clamp(2rem,5vw,4rem)]">
        <h2 id="collections" className="mb-8 text-center text-d2 md:mb-12">
          {t("از کدام قفسه شروع کنیم؟", "Which shelf first?")}
        </h2>
        <CollectionIndex items={collections} />
      </section>

      <HomeStory steps={steps.map((s): Step => ({ title: s.title[lang], body: s.body[lang], image: s.image, alt: s.alt[lang] }))} />

      {recipes.length > 0 && (
        <section aria-labelledby="recipes" className="relative z-2 bg-wax">
          <Edge shape="dome" at="top" className="text-wax" />
          <div className="shell section pb-[clamp(6rem,14vw,13rem)]">
            <div className="mb-6 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1 max-lg:justify-center max-lg:text-center md:mb-4">
              <h2 id="recipes" className="text-d1">
                {t("امروز چه می‌پزید؟", "What are you making?")}
              </h2>
              <Link href="/recipes" className="textlink py-1.5 text-lg font-medium">
                {t(`هر ${number(lang, recipes.length)} دستور`, `All ${recipes.length} recipes`)}
              </Link>
            </div>
            <Meals recipes={recipes.map((r) => toMeal(r, catalog))} />
          </div>
          <Edge shape="lean" className={seasonal ? "text-[#070404]" : "text-background"} />
        </section>
      )}

      {seasonal && <SeasonalOffer product={seasonal} catalog={catalog} edge />}

      {articles.length > 0 && (
        <section aria-labelledby="journal" className="shell pt-[clamp(4rem,9vw,9rem)] pb-[clamp(2rem,5vw,5rem)]">
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1 md:mb-8">
            <h2 id="journal" className="text-d4 text-amber-ink">
              {t("از یادداشت‌ها", "From the journal")}
            </h2>
            <Link href="/journal" className="textlink py-1.5 font-medium">
              {t("همهٔ یادداشت‌ها", "Read the journal")}
            </Link>
          </div>
          <JournalList articles={articles.slice(0, 4)} />
        </section>
      )}
    </>
  );
}
