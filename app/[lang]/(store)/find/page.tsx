import type { Metadata } from "next";
import { ByAddress } from "@/components/store/address";
import { FindPage } from "@/components/store/find-page";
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

export default async function Page() {
  const lang = await pageLang();
  const [honeys, catalog] = await Promise.all([getFinderHoneys(lang), getCatalog(lang)]);
  const blended = two(lang)("ترکیب پس از برداشت", "Blended after harvest");
  const harvest = Object.fromEntries(catalog.map((p) => [p.slug, harvestOf(lang, p.origin)?.label ?? (/\bblended\b|ترکیب/i.test(p.origin) ? blended : "")]));
  return (
    <ByAddress>
      <FindPage honeys={honeys} harvest={harvest} />
    </ByAddress>
  );
}
