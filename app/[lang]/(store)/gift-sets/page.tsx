import type { Metadata } from "next";
import { AddButton } from "@/components/store/add-button";
import { AddPair } from "@/components/store/add-pair";
import { CheckLine } from "@/components/store/check-line";
import { Folding } from "@/components/store/folding";
import { GiftBuilder } from "@/components/store/gift-builder";
import { Jar } from "@/components/store/jar";
import { Link } from "@/components/store/lang";
import { SectionHead } from "@/components/store/heading";
import { PageHeader } from "@/components/store/page-header";
import { Photo } from "@/components/store/photo";
import { LivePrice } from "@/components/store/price";
import { insideOf } from "@/components/store/seasonal-offer";
import { Part } from "@/components/store/part";
import { toCard } from "@/lib/card";
import { getCatalog } from "@/lib/data/catalog";
import { cutoutFor, roomFor, roomProps } from "@/lib/honey";
import { two, type Both, type Lang } from "@/lib/i18n";
import { pageLang } from "@/lib/lang";
import { pageMeta } from "@/lib/meta";
import type { ProductView } from "@/lib/types";
import { cn } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await pageLang();
  const t = two(lang);
  return pageMeta(
    lang,
    "/gift-sets",
    t("بسته‌های هدیهٔ عسل", "Honey gift sets"),
    t("جعبهٔ هدیه، مجموعهٔ چشیدن و جفت‌هایی که به هم می‌آیند. هنگام خرید می‌توانید یادداشت هدیه بنویسید.", "Boxed honey sets, a colour-order tasting set, and pairs that go well together. Add a gift message at checkout."),
  );
}

const pairs: { slugs: string[]; title: Both; text: Both }[] = [
  {
    slugs: ["chestnut-honey", "raw-honeycomb"],
    title: { fa: "برای سینی پنیر", en: "For a cheese board" },
    text: { fa: "عسل تلخِ شاه‌بلوط کنار پنیر کهنه، و یک تکه شان برای بقیهٔ سینی.", en: "Bitter chestnut honey for the blue, a cut of comb for everything else." },
  },
  {
    slugs: ["honey-ginger-blend", "forest-honey"],
    title: { fa: "برای کسی که همیشه چای دم کرده", en: "For someone who lives on tea" },
    text: { fa: "زنجبیلی برای عصرها، و عسل تیرهٔ جنگل برای چایی که پررنگ شده.", en: "Ginger for the afternoon, dark forest honey for the pot that has gone strong." },
  },
  {
    slugs: ["acacia-honey", "bee-pollen"],
    title: { fa: "برای اهل صبحانه", en: "For breakfast people" },
    text: { fa: "عسل ملایمی که طعم ماست را نمی‌پوشاند، و گرده که رویش بپاشند.", en: "Mild honey that won’t take over the yogurt, and pollen to scatter on top." },
  },
];

export default async function GiftSetsPage() {
  const lang = await pageLang();
  const t = two(lang);
  const catalog = await getCatalog(lang);
  const sets = catalog.filter((p) => p.category.slug === "gift-sets").sort((a, b) => a.rank - b.rank);
  const honeys = catalog.filter((p) => p.pfund != null && cutoutFor(p.slug)).sort((a, b) => a.pfund! - b.pfund!);
  return (
    <>
      <PageHeader title={t("سینی را خودتان بچینید", "Lay the tray yourself")}>
        <p>
          {t(
            "عسل سال‌ها می‌ماند و کمتر کسی پیدا می‌شود که به کارش نیاید. هر سه شیشه‌ای که می‌خواهید روی سینی بگذارید، یا پایین‌تر یکی از بسته‌های آماده را بردارید.",
            "Honey keeps for years and suits almost anyone. Put any three jars on the tray, or take a set that’s already boxed further down.",
          )}
        </p>
      </PageHeader>
      <div className="shell">
        <GiftBuilder honeys={honeys.map(toCard)} />
      </div>

      <Part aria-labelledby="sets" className="shell section">
        <SectionHead id="sets" title={t("بسته‌های آماده", "Ready to give")} center />
        <ul className="grid gap-3 lg:grid-cols-3 lg:items-stretch lg:gap-5">
          {sets.map((set, i) => (
            <li key={set.id} data-reveal style={{ "--i": i } as React.CSSProperties} className={cn("grid", ["lg:order-2", "lg:order-1", "lg:order-3"][i] ?? "lg:order-4")}>
              <Set lang={lang} set={set} catalog={catalog} first={i === 0} />
            </li>
          ))}
        </ul>
      </Part>

      <Part aria-labelledby="pairs" className="shell section">
        <SectionHead id="pairs" title={t("دوتایی‌ها", "Good pairs")}>
          <p>{t("دو چیزی که کنار هم بهترند، در کوچک‌ترین اندازه.", "Two things that are better together, in their smallest sizes.")}</p>
        </SectionHead>
        <ul className="grid gap-3 md:grid-cols-3 md:gap-5">
          {pairs.map((pair, at) => {
            const products = pair.slugs.flatMap((s) => catalog.filter((p) => p.slug === s));
            if (products.length !== pair.slugs.length) return null;
            return (
              <li key={pair.title.en} data-product data-reveal style={{ "--i": at } as React.CSSProperties} className="panel flex flex-col p-2.5">
                <div className="grid grid-cols-2 gap-2">
                  {products.map((p) => {
                    const cutout = cutoutFor(p.slug);
                    return (
                      <Link key={p.id} href={`/shop/${p.slug}`} {...(cutout && roomProps(roomFor(p)))} className={cn("relative flex aspect-[1.05] items-end justify-center overflow-hidden rounded-md", cutout ? "room pb-[5%]" : "bg-secondary")}>
                        {cutout ? <Jar src={cutout} alt={p.name} sizes="7rem" className="w-[58%]" /> : <Photo src={p.images[0].src} alt={p.name} sizes="12rem" />}
                      </Link>
                    );
                  })}
                </div>
                <div className="flex flex-1 flex-col px-2 pt-4 pb-1.5">
                  <h3 className="text-d4">{pair.title[lang]}</h3>
                  <p className="mt-0.5 mb-4 text-pretty text-muted-foreground">{pair.text[lang]}</p>
                  <div className="mt-auto [&_button]:w-full">
                    <AddPair products={products.map(toCard)} />
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
        <p className="mx-auto mt-8 max-w-[60ch] text-center text-pretty text-muted-foreground">
          {t(
            "می‌خواهید مستقیم به دست خودش برسد؟ هنگام خرید نشانی او را بنویسید و پیامتان را در یادداشت بسته بگذارید.",
            "Sending it straight to someone? Enter their address at checkout and write your message in the parcel note.",
          )}
        </p>
      </Part>
    </>
  );
}

/** One boxed set. Folded on a phone, like the honeys on the home page. */
function Set({ lang, set, catalog, first }: { lang: Lang; set: ProductView; catalog: ProductView[]; first: boolean }) {
  const t = two(lang);
  const inside = insideOf(set, catalog);
  const rest = set.contents.slice(inside.length);
  return (
    <article data-product className={cn("panel flex flex-col p-4 md:p-5", first && "on-honey border-transparent! bg-(--background)! shadow-floating!")}>
      <Folding
        name={t(`بیشتر دربارهٔ ${set.name}`, `More about ${set.name}`)}
        open={first}
        className="flex-1"
        head={
          <div className="flex items-center gap-4 lg:block">
            <span className="relative block size-20 shrink-0 overflow-hidden rounded-md bg-secondary lg:aspect-[1.4] lg:size-auto">
              <Photo src={set.images[0].src} alt="" sizes="(min-width: 1024px) 24rem, 6rem" className="object-[50%_68%]" />
            </span>
            <div className="min-w-0 lg:mt-5">
              <h3 className="text-d4 lg:text-d3">
                <Link href={`/shop/${set.slug}`} className="relative z-1 underline-offset-[0.25em] hover:underline">
                  {set.name}
                </Link>
              </h3>
              <p className="text-[0.9375rem] text-pretty text-muted-foreground max-lg:line-clamp-1">{set.summary}</p>
            </div>
          </div>
        }
      >
        <ul aria-label={t("توی بسته", "Inside")} className="grid gap-2.5 pt-4">
          {[...inside.map((p) => p.short), ...rest].map((c) => (
            <CheckLine key={c}>{c}</CheckLine>
          ))}
        </ul>
        <div className="mt-auto pt-5">
          <p className="heading border-t pt-4 text-2xl">
            <LivePrice toman={set.from} />
          </p>
          <AddButton product={toCard(set)} variant={first ? "default" : "outline"} className="mt-3 mb-1 w-full" />
        </div>
      </Folding>
    </article>
  );
}
