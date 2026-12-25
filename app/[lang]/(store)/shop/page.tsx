import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/store/page-header";
import { ShopBrowser } from "@/components/store/shop-browser";
import { ShopSkeleton } from "@/components/store/skeletons";
import { toCard } from "@/lib/card";
import { getCatalog, getCategories } from "@/lib/data/catalog";
import { two } from "@/lib/i18n";
import { pageLang } from "@/lib/lang";
import { pageMeta } from "@/lib/meta";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await pageLang();
  const t = two(lang);
  return pageMeta(
    lang,
    "/shop",
    t("فروشگاه عسل", "Shop honey and hive goods"),
    t("عسل خام و تک‌گل، شان عسل، فراورده‌های کندو و بسته‌های هدیه. با دسته، رنگ و قیمت پیدا کنید.", "Raw honey, floral honey, honeycomb, bee products and gift sets. Filter by category, colour and price."),
  );
}

export default async function ShopPage(props: PageProps<"/[lang]/shop">) {
  const t = two(await pageLang());
  return (
    <>
      <PageHeader title={t("فروشگاه", "The shop")} className="md:pb-9">
        <p>{t("همهٔ عسل‌های ما، با شان، گرده و بره‌مومی که از همان کندوها می‌آید.", "Every honey we carry, along with the comb, pollen and propolis that come from the same hives.")}</p>
      </PageHeader>
      <Suspense fallback={<ShopSkeleton />}>
        <Results searchParams={props.searchParams} />
      </Suspense>
    </>
  );
}

/** Waits for the address so a filtered link arrives already filtered. */
async function Results({ searchParams }: Pick<PageProps<"/[lang]/shop">, "searchParams">) {
  await searchParams;
  const lang = await pageLang();
  const [catalog, categories] = await Promise.all([getCatalog(lang), getCategories(lang)]);
  return <ShopBrowser products={catalog.map(toCard)} categories={categories} />;
}
