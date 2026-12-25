import type { Metadata } from "next";
import { Suspense } from "react";
import { FindPage } from "@/components/store/find-page";
import { ProductSkeleton } from "@/components/store/skeletons";
import { getCatalog } from "@/lib/data/catalog";
import { getFinderHoneys } from "@/lib/data/finder";
import { harvestOf } from "@/lib/honey";
import { two } from "@/lib/i18n";
import { pageLang } from "@/lib/lang";
import { pageMeta } from "@/lib/meta";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await pageLang();
  const t = two(lang);
  return pageMeta(
    lang,
    "/find",
    t("کدام عسل؟", "Find your honey"),
    t("بگویید برای چه می‌خواهید، چه طعمی و چه بافتی. عسل‌ها را به همان ترتیب برایتان می‌چینیم.", "Say what it’s for, how it should taste and whether it should pour. We’ll put our honeys in order for you."),
  );
}

export default function Page(props: PageProps<"/[lang]/find">) {
  return (
    <Suspense fallback={<ProductSkeleton />}>
      <Finder searchParams={props.searchParams} />
    </Suspense>
  );
}

/** Waits for the address so a shared result arrives already answered. */
async function Finder({ searchParams }: Pick<PageProps<"/[lang]/find">, "searchParams">) {
  await searchParams;
  const lang = await pageLang();
  const [honeys, catalog] = await Promise.all([getFinderHoneys(lang), getCatalog(lang)]);
  const blended = two(lang)("ترکیب پس از برداشت", "Blended after harvest");
  const harvest = Object.fromEntries(catalog.map((p) => [p.slug, harvestOf(lang, p.origin)?.label ?? (/\bblended\b|ترکیب/i.test(p.origin) ? blended : "")]));
  return <FindPage honeys={honeys} harvest={harvest} />;
}
