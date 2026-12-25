import type { Metadata } from "next";
import { Button } from "@/components/ui/button";
import { CollectionIndex, type Collection } from "@/components/store/collection-index";
import { FaqList } from "@/components/store/faq-list";
import { Go, SectionHead } from "@/components/store/heading";
import { HomeBest } from "@/components/store/home-best";
import { HomeFinder } from "@/components/store/home-finder";
import { HomeHero } from "@/components/store/home-hero";
import { HomeRecipes } from "@/components/store/home-recipes";
import { HomeSteps, type Step } from "@/components/store/home-steps";
import { Link } from "@/components/store/lang";
import { SeasonalOffer } from "@/components/store/seasonal-offer";
import { ArticleCard } from "@/components/store/story-cards";
import { getCatalog, getSettings } from "@/lib/data/catalog";
import { getArticles, getRecipes } from "@/lib/data/editorial";
import { getFinderHoneys } from "@/lib/data/finder";
import { faq } from "@/lib/faq";
import { count, money } from "@/lib/format";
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
  const [catalog, honeys, recipes, articles, settings] = await Promise.all([getCatalog(lang), getFinderHoneys(lang), getRecipes(lang), getArticles(lang), getSettings()]);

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
    { href: "/shop", name: t("همهٔ محصولات", "All products"), line: count(lang, catalog.length, "محصول", "product"), image: "/images/fa/lineup.webp" },
  ].filter((c) => c.line);

  // The shop's own order.
  const place = (id: string) => catalog.findIndex((p) => p.id === id);
  const best = honeys
    .filter((h) => h.card.inStock)
    .sort((a, b) => place(a.card.id) - place(b.card.id))
    .slice(0, 3);
  const seasonal = catalog.find((p) => p.isSeasonal);
  const start = Math.max(0, honeys.findIndex((h) => h.card.slug === "wildflower-raw-honey"));
  const questions = faq(lang, settings).flatMap((g, i) => g.items.slice(0, i ? 2 : 1));

  return (
    <>
      {honeys.length > 0 && <HomeHero honeys={honeys} />}

      {best.length > 0 && (
        <section aria-labelledby="best" className="shell section">
          <SectionHead id="best" title={t("پرفروش‌ترین عسل‌ها", "Best sellers")} center />
          <HomeBest honeys={best} />
        </section>
      )}

      {honeys.length > 1 && (
        <section aria-labelledby="finder" className="shell section">
          <SectionHead id="finder" title={t("کدام عسل به شما می‌خورد؟", "Which honey suits you?")}>
            <p>{t("بگویید برای چه می‌خواهید تا شیشه‌اش را نشان بدهیم.", "Tell us what it’s for and we’ll point at a jar.")}</p>
          </SectionHead>
          <HomeFinder honeys={honeys} start={start} />
        </section>
      )}

      <section aria-labelledby="collections" className="shell section">
        <SectionHead id="collections" title={t("از کدام قفسه شروع کنیم؟", "Which shelf first?")} more={{ href: "/shop", label: t("رفتن به فروشگاه", "Go to the shop") }} />
        <CollectionIndex items={collections} />
      </section>

      <section aria-labelledby="story" className="section comb relative isolate [--comb-ink:#f3e3bd]">
        <div className="shell">
          <SectionHead id="story" title={t("از کندو تا خانه", "From hive to home")} center>
            <p>
              {t(
                "عسل خرداد با عسل مرداد فرق دارد. برای همین هر عسل از قاب تا شیشه جدا می‌ماند.",
                "June tastes different from August. So each honey stays separate, from the frame to the jar.",
              )}
            </p>
          </SectionHead>
          <HomeSteps steps={steps.map((s): Step => ({ title: s.title[lang], body: s.body[lang], image: s.image, alt: s.alt[lang] }))} />
          <p className="mt-8 text-center md:mt-10">
            <Button asChild size="lg">
              <Link href="/our-story">
                {t("داستان ما را بخوانید", "Read our story")}
                <Go />
              </Link>
            </Button>
          </p>
        </div>
      </section>

      {seasonal && (
        <div className="shell section">
          <SeasonalOffer product={seasonal} catalog={catalog} />
        </div>
      )}

      {recipes.length > 0 && (
        <section aria-labelledby="recipes" className="shell section">
          <SectionHead id="recipes" title={t("امروز چه می‌پزید؟", "What are you making?")} more={{ href: "/recipes", label: t(`هر ${number(lang, recipes.length)} دستور`, `All ${recipes.length} recipes`) }} />
          <HomeRecipes
            recipes={recipes.map(({ id, slug, title, excerpt, cover, totalMinutes, difficulty, productSlug, category, categoryName }) => ({ id, slug, title, excerpt, cover, totalMinutes, difficulty, productSlug, category, categoryName }))}
          />
        </section>
      )}

      {articles.length > 0 && (
        <section aria-labelledby="journal" className="shell section">
          <SectionHead id="journal" title={t("از یادداشت‌ها", "From the journal")} more={{ href: "/journal", label: t("همهٔ یادداشت‌ها", "Read the journal") }} />
          <ul className="no-scrollbar -mx-4 -my-3 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 py-3 md:mx-0 md:grid md:snap-none md:grid-cols-3 md:gap-5 md:overflow-visible md:px-0">
            {articles.slice(0, 3).map((a, i) => (
              <li key={a.id} data-reveal className="w-[82%] shrink-0 snap-center md:w-auto" style={{ "--i": i } as React.CSSProperties}>
                <ArticleCard article={a} sizes="(min-width: 768px) 26rem, 80vw" />
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="questions" className="shell section">
        <SectionHead id="questions" title={t("قبل از خرید", "Before you order")} center />
        <FaqList items={questions} className="mx-auto max-w-3xl" />
        <p className="mt-6 text-center">
          <Button asChild variant="outline">
            <Link href="/faq">{t("همهٔ پرسش‌ها", "All questions")}</Link>
          </Button>
        </p>
      </section>
    </>
  );
}
